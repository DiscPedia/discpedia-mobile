import { useRef } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import type { AiRecommendationCard } from '@/apis/ai/recommendation';
import Logo from '@/assets/icons/logo.svg';

import AiRecommendationList from './AiRecommendationList';

export type AiChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  recommendations?: AiRecommendationCard[];
  /** AI가 제안한 다음 질문. 마지막 답변에만 보여준다. */
  suggestedReplies?: string[];
  isError?: boolean;
};

type Props = {
  messages: AiChatMessage[];
  suggestedPrompts: string[];
  /** 질문을 보내는 중에는 제안 질문을 누를 수 없다 */
  isSending: boolean;
  onPromptSelect: (prompt: string) => void;
  onAlbumPress: (albumId: number) => void;
};

const bubbleClass = (message: AiChatMessage) => {
  if (message.role === 'user') return 'rounded-tr-md bg-[#F3732A]';
  if (message.isError) return 'rounded-tl-md bg-[#FFF1EC]';
  return 'rounded-tl-md bg-white';
};

const textClass = (message: AiChatMessage) => {
  if (message.role === 'user') return 'text-white';
  if (message.isError) return 'text-[#B7431D]';
  return 'text-[#1F2632]';
};

/** AI 대화 목록 (웹 AiChatMessages 대응). 새 메시지가 오면 맨 아래로 스크롤한다. */
const AiChatMessages = ({
  messages,
  suggestedPrompts,
  isSending,
  onPromptSelect,
  onAlbumPress,
}: Props) => {
  const scrollRef = useRef<ScrollView>(null);
  const lastMessage = messages[messages.length - 1];
  const followUps =
    lastMessage?.role === 'assistant' && !isSending ? (lastMessage.suggestedReplies ?? []) : [];
  const chips = messages.length === 1 ? suggestedPrompts : followUps;

  return (
    <ScrollView
      ref={scrollRef}
      className="flex-1"
      contentContainerClassName="gap-4 px-4 py-5"
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
      {messages.map((message) => (
        <View
          key={message.id}
          className={`flex-row items-start gap-2.5 ${
            message.role === 'user' ? 'justify-end' : 'justify-start'
          }`}>
          {message.role === 'assistant' ? (
            <View className="h-10 w-[72px] items-center justify-center rounded-full bg-white px-2 shadow-sm">
              <Logo width={56} height={10} />
            </View>
          ) : null}
          <View
            className={`max-w-[78%] shrink rounded-[22px] px-4 py-3 shadow-sm ${bubbleClass(message)}`}>
            {message.content ? (
              <Text className={`text-sm leading-6 ${textClass(message)}`}>{message.content}</Text>
            ) : (
              <Text className="text-sm leading-6 text-[#9BA1AA]">추천을 찾고 있어요…</Text>
            )}
            {message.recommendations && message.recommendations.length > 0 ? (
              <AiRecommendationList items={message.recommendations} onAlbumPress={onAlbumPress} />
            ) : null}
          </View>
        </View>
      ))}

      {chips.length > 0 ? (
        <View className="flex-row flex-wrap justify-end gap-2 pl-12">
          {chips.map((prompt) => (
            <Pressable
              key={prompt}
              onPress={() => onPromptSelect(prompt)}
              className="rounded-full border border-[#DDE0E5] bg-white px-3 py-2 shadow-sm">
              <Text className="text-xs text-[#4B5563]">{prompt}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
};

export default AiChatMessages;
