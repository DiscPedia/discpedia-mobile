import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';

import type { AiConversation } from '@/apis/ai/chat';
import { useAiConversations, useConversationPreview } from '@/hooks/ai';
import { useGoBack } from '@/lib/navigation';
import PageHeader, { HeaderAction } from '@/components/common/PageHeader';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';
import Spinner from '@/components/common/Spinner';
import EmptyState from '@/components/common/EmptyState';
import { ChatIcon } from '@/components/common/icons';
import { colors } from '@/constants/colors';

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
      {lastQuestion === undefined && preview.isPending ? (
        <Skeleton className="my-0.5 h-3.5 w-3/5" />
      ) : (
        <Text numberOfLines={1} className="text-[15px] font-semibold text-[#151923]">
          {lastQuestion ?? '대화 내용을 불러오지 못했어요'}
        </Text>
      )}
      <Text className="mt-1 text-xs text-[#9BA1AA]">
        질문 {conversation.lastTurnNumber}개 · {formatUpdatedAt(conversation.updatedAt)}
      </Text>
    </Pressable>
  );
};

const SKELETON_COUNT = 5;

/** ConversationRow와 같은 틀: 마지막 질문 한 줄 + 질문 수·시각 한 줄 */
const ConversationRowSkeleton = () => (
  <View className="rounded-2xl bg-white px-4 py-3.5">
    <Skeleton className="my-0.5 h-3.5 w-3/5" />
    <Skeleton className="mb-0.5 mt-1.5 h-3 w-24" />
  </View>
);

/** AI 대화 목록. 지난 대화를 골라 이어서 볼 수 있다. */
export default function AiChatsScreen() {
  const router = useRouter();
  const goBack = useGoBack('/ai-chat');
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

  return (
    <View className="flex-1 bg-page">
      <PageHeader
        title="대화 목록"
        onBack={goBack}
        right={
          <HeaderAction onPress={() => router.push('/ai-chat?new=1')} tone="primary">
            새 대화
          </HeaderAction>
        }
      />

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
          conversations.isPending ? (
            <SkeletonGroup className="gap-2.5">
              {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <ConversationRowSkeleton key={index} />
              ))}
            </SkeletonGroup>
          ) : conversations.isError ? (
            <View className="rounded-2xl bg-white p-4">
              <Text className="text-sm text-red-600">대화 목록을 불러오지 못했어요.</Text>
            </View>
          ) : (
            <EmptyState
              icon={<ChatIcon size={24} color={colors.brandInk} />}
              title="아직 AI와 나눈 대화가 없어요"
              description="듣고 싶은 분위기나 예산을 말하면 음반을 추천해 드려요."
              actionLabel="새 대화 시작"
              onAction={() => router.push('/ai-chat?new=1')}
            />
          )
        }
        ListFooterComponent={
          conversations.isFetchingNextPage ? (
            <View className="items-center py-3">
              <Spinner />
            </View>
          ) : null
        }
      />
    </View>
  );
}
