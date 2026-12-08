import { Pressable, Text, View } from 'react-native';

import type { ReviewItem, ReviewSort } from '@/apis/review';
import { HeartIcon, StarIcon } from '@/components/common/icons';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';
import { colors } from '@/constants/colors';

type Props = {
  items: ReviewItem[];
  sort: ReviewSort;
  currentUserId?: string | null;
  isPending?: boolean;
  isError?: boolean;
  onSortChange?: (sort: ReviewSort) => void;
  onToggleLike?: (review: ReviewItem) => void;
  onEdit?: (review: ReviewItem) => void;
  onDelete?: (review: ReviewItem) => void;
  onReport?: (review: ReviewItem) => void;
};

const formatDate = (value: string) => value.split('T')[0]?.replaceAll('-', '.') ?? value;

/** 리뷰 카드와 같은 틀: 작성자 · 별점 / 본문 / 날짜 · 좋아요 */
const ReviewSkeleton = () => (
  <View className="rounded-2xl border border-gray-100 p-4">
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-2">
        <Skeleton className="h-7 w-7 rounded-full" />
        <Skeleton className="h-3.5 w-20" />
      </View>
      <Skeleton className="h-3.5 w-8" />
    </View>
    <Skeleton className="mb-1.5 mt-3 h-3 w-full" />
    <Skeleton className="my-1 h-3 w-3/4" />
    <View className="mt-3 flex-row items-center justify-between">
      <Skeleton className="my-0.5 h-3 w-16" />
      <Skeleton className="my-0.5 h-3 w-12" />
    </View>
  </View>
);

const ReviewList = ({
  items,
  sort,
  currentUserId = null,
  isPending = false,
  isError = false,
  onSortChange,
  onToggleLike,
  onEdit,
  onDelete,
  onReport,
}: Props) => {
  const sortPillClassName = (active: boolean) =>
    `rounded-full px-3 py-1 ${active ? 'bg-white shadow-sm' : ''}`;
  const sortTextClassName = (active: boolean) =>
    `text-xs ${active ? 'font-semibold text-gray-900' : 'text-gray-500'}`;

  return (
    <View className="bg-white px-5 pb-24">
      {/* 정렬은 오른쪽에 모아 둔다 */}
      <View className="mb-3 flex-row justify-end">
        <View className="flex-row items-center gap-1 rounded-full bg-gray-100 p-1">
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: sort === 'LATEST' }}
            onPress={() => onSortChange?.('LATEST')}
            className={sortPillClassName(sort === 'LATEST')}>
            <Text className={sortTextClassName(sort === 'LATEST')}>최신순</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: sort === 'RATING_DESC' }}
            onPress={() => onSortChange?.('RATING_DESC')}
            className={sortPillClassName(sort === 'RATING_DESC')}>
            <Text className={sortTextClassName(sort === 'RATING_DESC')}>별점순</Text>
          </Pressable>
        </View>
      </View>

      {isPending ? (
        <SkeletonGroup className="gap-3">
          {Array.from({ length: 3 }, (_, index) => (
            <ReviewSkeleton key={index} />
          ))}
        </SkeletonGroup>
      ) : null}

      {!isPending && isError ? (
        <View className="rounded-2xl border border-gray-100 p-4">
          <Text className="text-sm text-gray-500">리뷰를 불러오지 못했습니다.</Text>
        </View>
      ) : null}

      {!isPending && !isError && items.length === 0 ? (
        <View className="rounded-2xl border border-gray-100 p-4">
          <Text className="text-sm text-gray-500">아직 작성된 리뷰가 없습니다.</Text>
        </View>
      ) : null}

      {!isPending && !isError && items.length > 0 ? (
        <View className="gap-3">
          {items.map((item) => {
            const isMine = Boolean(currentUserId && item.writer.userId === currentUserId);

            return (
              <View
                key={item.reviewId}
                className="rounded-2xl border border-gray-100 p-4 shadow-sm">
                <View className="flex-row items-center justify-between">
                  <View className="min-w-0 flex-row items-center gap-2">
                    <Text className="h-7 w-7 rounded-full bg-gray-100 text-center text-xs leading-7">
                      {item.writer.profileInitial || item.writer.nickname[0]}
                    </Text>
                    <Text numberOfLines={1} className="text-sm font-semibold text-gray-900">
                      {item.writer.nickname}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <StarIcon size={14} />
                    <Text className="text-xs font-semibold text-gray-700">{item.rating}</Text>
                  </View>
                </View>

                <Text className="mt-2 text-[13px] leading-relaxed text-gray-700">
                  {item.content}
                </Text>

                <View className="mt-3 flex-row items-center justify-between">
                  <Text className="text-xs text-gray-500">{formatDate(item.createdAt)}</Text>
                  <View className="flex-row items-center gap-3">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={item.likedByMe ? '좋아요 취소' : '좋아요'}
                      accessibilityState={{ selected: item.likedByMe }}
                      hitSlop={8}
                      onPress={() => onToggleLike?.(item)}
                      className="flex-row items-center gap-1">
                      <HeartIcon
                        size={14}
                        filled={item.likedByMe}
                        color={item.likedByMe ? colors.danger : colors.muted}
                      />
                      <Text
                        className={`text-xs font-medium ${
                          item.likedByMe ? 'text-red-500' : 'text-gray-500'
                        }`}>
                        {item.likeCount}
                      </Text>
                    </Pressable>
                    {!isMine && onReport ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${item.writer.nickname}님의 리뷰 신고`}
                        hitSlop={6}
                        onPress={() => onReport(item)}>
                        <Text className="text-xs font-medium text-gray-500">신고</Text>
                      </Pressable>
                    ) : null}
                    {isMine ? (
                      <>
                        <Pressable onPress={() => onEdit?.(item)}>
                          <Text className="text-xs font-medium text-gray-500">수정</Text>
                        </Pressable>
                        <Pressable onPress={() => onDelete?.(item)}>
                          <Text className="text-xs font-medium text-red-400">삭제</Text>
                        </Pressable>
                      </>
                    ) : null}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
};

export default ReviewList;
