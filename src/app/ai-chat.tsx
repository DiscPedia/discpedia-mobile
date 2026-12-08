import { useLocalSearchParams, useRouter } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, View } from 'react-native';

import {
  AI_MESSAGE_MAX_LENGTH,
  createConversation,
  getConversationMessages,
  getConversations,
  sendConversationMessage,
  type AiConversationTurn,
} from '@/apis/ai/chat';
import { aiErrorMessage, isApiErrorCode } from '@/apis/ai/errors';
import AiChatInput from '@/components/ai/AiChatInput';
import AiChatMessages, { type AiChatMessage } from '@/components/ai/AiChatMessages';
import { aiChatKeys } from '@/hooks/ai';
import { useGoBack } from '@/lib/navigation';
import PageHeader, { HeaderAction } from '@/components/common/PageHeader';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';

const welcomeMessage: AiChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    '안녕하세요! 찾고 있는 음반의 분위기, 예산, LP·CD 같은 조건을 알려주시면 취향에 맞게 추천해드릴게요.',
};

const suggestedPrompts = [
  '비 오는 날 듣기 좋은 국내 인디 LP',
  '5만원 이하 입문용 재즈 앨범',
  '내 컬렉션과 겹치지 않는 음반',
];

/** 저장된 한 턴(질문+답변)을 화면 메시지 두 개로 바꾼다. */
const turnToMessages = (turn: AiConversationTurn): AiChatMessage[] => [
  { id: `${turn.clientMessageId}-q`, role: 'user', content: turn.text },
  {
    id: `${turn.clientMessageId}-a`,
    role: 'assistant',
    content: turn.response.reply,
    recommendations: turn.response.items,
    suggestedReplies: turn.response.suggestedReplies,
  },
];

/**
 * 대화방에 질문을 보낸다. 다른 기기 등에서 턴이 먼저 저장돼 409 AI_CONVERSATION_CHANGED가
 * 나면 같은 clientMessageId로 한 번 더 보낸다 (서버가 최신 기록으로 문맥을 다시 만든다).
 */
const sendWithRetry = async (conversationId: string, clientMessageId: string, text: string) => {
  try {
    return await sendConversationMessage(conversationId, clientMessageId, text);
  } catch (error) {
    if (!isApiErrorCode(error, 'AI_CONVERSATION_CHANGED')) throw error;
    return sendConversationMessage(conversationId, clientMessageId, text);
  }
};

/** 이전 대화를 불러오는 동안: AI 말풍선(왼쪽) · 내 질문(오른쪽) · AI 답변(왼쪽) 자리 */
const ChatHistorySkeleton = () => (
  <SkeletonGroup className="flex-1 gap-4 px-4 py-5">
    <View className="flex-row items-start gap-2.5">
      <Skeleton className="h-10 w-[72px] rounded-full" />
      <View className="w-[66%] rounded-[22px] rounded-tl-md bg-white px-4 py-3">
        <Skeleton className="my-[5px] h-3.5 w-full" />
        <Skeleton className="my-[5px] h-3.5 w-full" />
        <Skeleton className="my-[5px] h-3.5 w-1/2" />
      </View>
    </View>
    <View className="flex-row justify-end">
      <Skeleton className="h-12 w-[58%] rounded-[22px] rounded-tr-md" />
    </View>
    <View className="flex-row items-start gap-2.5">
      <Skeleton className="h-10 w-[72px] rounded-full" />
      <View className="w-[66%] rounded-[22px] rounded-tl-md bg-white px-4 py-3">
        <Skeleton className="my-[5px] h-3.5 w-full" />
        <Skeleton className="my-[5px] h-3.5 w-2/3" />
      </View>
    </View>
  </SkeletonGroup>
);

/**
 * AI에게 물어보기 (웹 AiChatPage 대응).
 * - 대화 목록에서 고른 대화방(conversationId)이 있으면 그 대화를 보여준다.
 * - 홈에서 질문을 들고 오거나 목록에서 새 대화(new)를 누르면 새 대화로 시작한다.
 * - 그 밖에는 최근 대화를 이어 보여준다.
 */
export default function AiChatScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{
    initialMessage?: string;
    conversationId?: string;
    new?: string;
  }>();
  const initialMessage = params.initialMessage?.trim() ?? '';
  const selectedConversationId = params.conversationId;
  const startsNew = Boolean(initialMessage) || params.new === '1';

  const [messages, setMessages] = useState<AiChatMessage[]>([welcomeMessage]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string>();
  const [isSending, setIsSending] = useState(false);
  // 대화 기록을 불러오는 중. 새 대화로 시작하면 불러오지 않는다.
  const [isLoadingHistory, setIsLoadingHistory] = useState(!startsNew);
  const initialized = useRef(false);

  const sendMessage = async (rawMessage: string) => {
    const content = rawMessage.trim().slice(0, AI_MESSAGE_MAX_LENGTH);
    if (!content || isSending || isLoadingHistory) return;

    const assistantId = randomUUID();
    setMessages((current) => [
      ...current,
      { id: randomUUID(), role: 'user', content },
      { id: assistantId, role: 'assistant', content: '' },
    ]);
    setInput('');
    setIsSending(true);

    try {
      // 대화방은 첫 질문을 보낼 때 만든다 (빈 대화방이 쌓이지 않게).
      let id = conversationId;
      if (!id) {
        id = (await createConversation()).conversationId;
        setConversationId(id);
      }

      const turn = await sendWithRetry(id, randomUUID(), content);
      // 대화 목록의 순서·질문 수·미리보기가 바뀌었으니 다시 읽게 한다.
      void queryClient.invalidateQueries({ queryKey: aiChatKeys.conversations });
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content: turn.response.reply,
                recommendations: turn.response.items,
                suggestedReplies: turn.response.suggestedReplies,
              }
            : message,
        ),
      );
    } catch (error) {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantId
            ? { ...message, content: aiErrorMessage(error), isError: true }
            : message,
        ),
      );
    } finally {
      setIsSending(false);
    }
  };

  // 처음 들어왔을 때 어떤 대화를 보여줄지 정한다.
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    if (initialMessage) {
      void sendMessage(initialMessage);
      return;
    }
    if (startsNew) return;

    const loadConversation = async () => {
      try {
        let target: { conversationId: string; lastTurnNumber: number } | undefined;
        if (selectedConversationId) {
          // 목록에서 고른 대화방. 목록에는 질문이 있는 방만 나온다.
          target = { conversationId: selectedConversationId, lastTurnNumber: 1 };
        } else {
          target = (await getConversations(0, 1)).items[0];
        }
        if (!target) return;
        // 질문 전송이 실패해 비어 있는 방이면 새로 만들지 않고 그 방을 이어 쓴다.
        if (target.lastTurnNumber === 0) {
          setConversationId(target.conversationId);
          return;
        }

        // 최근 순번부터 오므로 뒤집어서 시간순으로 보여준다 (최근 50턴까지).
        const turns = (await getConversationMessages(target.conversationId)).items;
        setConversationId(target.conversationId);
        setMessages([welcomeMessage, ...[...turns].reverse().flatMap(turnToMessages)]);
      } catch (error) {
        // 기록을 못 불러와도 새 대화는 할 수 있다.
        console.error(error);
      } finally {
        setIsLoadingHistory(false);
      }
    };
    void loadConversation();
  });

  const busy = isSending || isLoadingHistory;

  const startNewConversation = () => {
    if (busy) return;
    setConversationId(undefined);
    setMessages([welcomeMessage]);
    setInput('');
  };

  return (
    // Android는 edge-to-edge라 창이 키보드에 맞춰 줄지 않는다 — 두 플랫폼 모두 padding (Expo 키보드 가이드).
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: '#F5F5F5' }}>
      <PageHeader
        title="AI에게 물어보기"
        onBack={goBack}
        right={
          <>
            <HeaderAction onPress={() => router.push('/ai-chats')} disabled={busy}>
              목록
            </HeaderAction>
            <HeaderAction onPress={startNewConversation} disabled={busy} tone="primary">
              새 대화
            </HeaderAction>
          </>
        }
      />

      {isLoadingHistory ? (
        <ChatHistorySkeleton />
      ) : (
        <AiChatMessages
          messages={messages}
          suggestedPrompts={suggestedPrompts}
          isSending={isSending}
          onPromptSelect={(prompt) => void sendMessage(prompt)}
          onAlbumPress={(albumId) =>
            router.push({ pathname: '/detail/[id]', params: { id: String(albumId) } })
          }
        />
      )}

      <AiChatInput
        value={input}
        isSending={busy}
        onChange={setInput}
        onSend={() => void sendMessage(input)}
      />
    </KeyboardAvoidingView>
  );
}
