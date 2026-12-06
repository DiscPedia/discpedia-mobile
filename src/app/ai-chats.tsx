import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AiConversation } from '@/apis/ai/chat';
import { useAiConversations, useConversationPreview } from '@/hooks/ai';
import { useGoBack } from '@/lib/navigation';

/** "방금", "10분 전", "3시간 전", "4일 전", 일주일이 넘으면 "12월 1일" */
const formatUpdatedAt = (iso: string, now = Date.now()) => {
  const diffMin = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return '방금';
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}일 전`;
  const date = new Date(iso);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
};

/** 대화방 한 줄: 마지막 질문 + 질문 수 + 갱신 시각 */
const ConversationRow = ({
  conversation,
  onPress,
}: {
  conversation: AiConversation;
  onPress: (conversationId: string) => void;
}) => {
  const preview = useConversationPreview(conversation.conversationId, true);
  const lastQuestion = preview.data?.text;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(conversation.conversationId)}
      className="rounded-2xl bg-white px-4 py-3.5">
      <Text numberOfLines={1} className="text-[15px] font-semibold text-[#151923]">
        {lastQuestion ?? (preview.isPending ? '불러오는 중…' : '대화 내용을 불러오지 못했어요')}
      </Text>
      <Text className="mt-1 text-xs text-[#9BA1AA]">
        질문 {conversation.lastTurnNumber}개 · {formatUpdatedAt(conversation.updatedAt)}
      </Text>
    </Pressable>
  );
};

/** AI 대화 목록. 지난 대화를 골라 이어서 볼 수 있다. */
export default function AiChatsScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const insets = useSafeAreaInsets();
  const conversations = useAiConversations();

  const items = useMemo(
    () =>
      (conversations.data?.pages ?? [])
        .flatMap((page) => page.items)
        .filter((conversation) => conversation.lastTurnNumber > 0),
    [conversations.data],
  );

  const openConversation = (conversationId: string) =>
    router.push({ pathname: '/ai-chat', params: { conversationId } });

  const emptyMessage = conversations.isPending
    ? '대화 목록을 불러오고 있어요…'
    : conversations.isError
      ? '대화 목록을 불러오지 못했어요.'
      : '아직 AI와 나눈 대화가 없어요.';

  return (
    <View className="flex-1 bg-[#F5F5F6]">
      <View className="border-b border-black/5 bg-white" style={{ paddingTop: insets.top }}>
        <View className="h-[68px] flex-row items-center justify-between px-4">
          <Pressable
            accessibilityLabel="뒤로 가기"
            onPress={() => goBack()}
            className="h-10 w-10 justify-center">
            <Text className="text-[28px] font-light text-[#151923]">←</Text>
          </Pressable>
          <Text className="text-lg font-extrabold text-[#151923]">대화 목록</Text>
          <Pressable onPress={() => router.push('/ai-chat?new=1')}>
            <Text className="text-sm font-semibold text-[#F26D2B]">새 대화</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.conversationId}
        contentContainerClassName="gap-2.5 px-4 pb-10 pt-4"
        renderItem={({ item }) => (
          <ConversationRow conversation={item} onPress={openConversation} />
        )}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (conversations.hasNextPage && !conversations.isFetchingNextPage) {
            void conversations.fetchNextPage();
          }
        }}
        refreshControl={
          <RefreshControl
            refreshing={conversations.isRefetching}
            onRefresh={() => void conversations.refetch()}
          />
        }
        ListEmptyComponent={
          <View className="rounded-2xl bg-white p-4">
            <Text
              className={`text-sm ${conversations.isError ? 'text-red-600' : 'text-[#9BA1AA]'}`}>
              {emptyMessage}
            </Text>
          </View>
        }
        ListFooterComponent={
          conversations.isFetchingNextPage ? (
            <Text className="py-3 text-center text-xs text-[#9BA1AA]">불러오는 중…</Text>
          ) : null
        }
      />
    </View>
  );
}
