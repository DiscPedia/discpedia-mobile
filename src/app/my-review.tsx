import { useRouter } from 'expo-router';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';

import type { MyReviewItem } from '@/apis/mypage/myreview';
import TrashCanIcon from '@/assets/icons/trashCan.svg';
import WriteIcon from '@/assets/icons/write.svg';
import PageHeader from '@/components/common/PageHeader';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';
import { StarRow } from '@/components/common/StarRow';
import { Image } from '@/components/ui/image';
import { useDeleteMyReview, useMyReviews } from '@/hooks/my-reviews';
import { confirm } from '@/lib/confirm';
import { getHighQualityCoverUrl } from '@/util/imageUtil';
import EmptyState from '@/components/common/EmptyState';
import { PencilIcon } from '@/components/common/icons';
import { colors } from '@/constants/colors';

const SKELETON_COUNT = 3;

/** 리뷰 카드와 같은 틀: 커버 + 음반명·아티스트, 아래에 별점·날짜와 본문 */
const ReviewCardSkeleton = () => (
  <View className="rounded-[18px] border border-gray-200 bg-white p-4 shadow-sm">
    <View className="flex-row gap-3">
      <Skeleton className="h-[72px] w-[72px] rounded-xl" />
      <View className="min-w-0 flex-1 pt-0.5">
        <Skeleton className="my-1 h-4 w-3/5" />
        <Skeleton className="mb-[3px] mt-[5px] h-3.5 w-2/5" />
      </View>
    </View>
    <View className="mt-3 rounded-xl bg-[#f9f9f9] p-3">
      <Skeleton className="mb-2.5 mt-0.5 h-3.5 w-36" />
      <Skeleton className="my-1 h-3.5 w-full" />
      <Skeleton className="my-1 h-3.5 w-2/3" />
    </View>
  </View>
);

export default function MyReviewScreen() {
  const router = useRouter();
  const reviews = useMyReviews();
  const removeReview = useDeleteMyReview();

  const handleEdit = (item: MyReviewItem) =>
    router.push({
      pathname: '/review/edit/[reviewId]',
      params: {
        reviewId: String(item.reviewId),
        albumId: String(item.album.albumId),
        rating: String(item.rating),
        content: item.content,
      },
    });

  const handleDelete = async (item: MyReviewItem) => {
    const ok = await confirm('리뷰를 삭제하시겠습니까?');
    if (!ok) return;

    removeReview.mutate(item.reviewId, {
      onError: () => Alert.alert('실패', '리뷰 삭제에 실패했습니다.'),
    });
  };

  return (
    <View className="flex-1 bg-page">
      <PageHeader title="내 리뷰 모아보기" fallback="/my-page" />
      <FlatList
        data={reviews.data?.items ?? []}
        keyExtractor={(item) => String(item.reviewId)}
        contentContainerClassName="gap-3 px-4 pb-8 pt-3"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          reviews.isPending ? (
            <SkeletonGroup className="gap-3">
              {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <ReviewCardSkeleton key={index} />
              ))}
            </SkeletonGroup>
          ) : reviews.isError ? (
            <View className="rounded-2xl border border-red-200 bg-white p-4">
              <Text className="text-sm text-red-600">리뷰를 불러오지 못했습니다.</Text>
            </View>
          ) : (
            <EmptyState
              icon={<PencilIcon size={24} color={colors.brandInk} />}
              title="아직 쓴 리뷰가 없어요"
              description="들은 음반에 별점과 리뷰를 남겨 보세요."
              actionLabel="음반 찾기"
              onAction={() => router.navigate('/search')}
            />
          )
        }
        renderItem={({ item }) => (
          <View className="rounded-[18px] border border-gray-200 bg-white p-4 shadow-sm">
            <View className="flex-row gap-3">
              <Image
                source={{ uri: getHighQualityCoverUrl(item.album.coverImageUrl) }}
                contentFit="cover"
                className="h-[72px] w-[72px] rounded-xl bg-gray-100"
              />
              <View className="min-w-0 flex-1 pt-0.5">
                <Text numberOfLines={1} className="font-semibold text-gray-900">
                  {item.album.albumName}
                </Text>
                <Text numberOfLines={1} className="mt-0.5 text-sm text-gray-500">
                  {item.album.artistName}
                </Text>
              </View>
              <View className="flex-row gap-1 self-start pt-0.5">
                <Pressable
                  accessibilityLabel="리뷰 수정"
                  onPress={() => handleEdit(item)}
                  className="rounded-lg p-1.5">
                  <WriteIcon width={20} height={20} />
                </Pressable>
                <Pressable
                  accessibilityLabel="리뷰 삭제"
                  onPress={() => handleDelete(item)}
                  className="rounded-lg p-1.5">
                  <TrashCanIcon width={20} height={20} />
                </Pressable>
              </View>
            </View>

            {item.hidden ? (
              <View className="mt-3 rounded-xl border border-red-100 bg-red-50 px-3 py-2">
                <View className="self-start rounded-full bg-red-500 px-2 py-0.5">
                  <Text className="text-[11px] font-bold text-white">신고된 리뷰</Text>
                </View>
                <Text className="mt-1 text-xs leading-relaxed text-red-700">
                  신고가 쌓여 다른 사용자에게 보이지 않아요. 삭제하면 이 음반에 리뷰를 다시 쓸 수
                  있어요.
                </Text>
              </View>
            ) : null}
            <View className="mt-3 rounded-xl bg-[#f9f9f9] p-3">
              <View className="mb-2 flex-row items-center gap-3">
                <StarRow rating={item.rating} />
                <Text className="text-xs text-gray-500">{item.reviewDate}</Text>
              </View>
              <Text className="text-sm leading-relaxed text-gray-900">{item.content}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}
