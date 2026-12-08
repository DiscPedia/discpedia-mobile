import * as WebBrowser from 'expo-web-browser';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { ApiError } from '@/apis/auth/ApiService';
import { getCollectionAlbumAladinItemId } from '@/apis/collection/collection';
import type { ReviewItem, ReviewReportReason, ReviewSort } from '@/apis/review';
import AlbumHero from '@/components/detail/AlbumHero';
import BottomCTA from '@/components/detail/BottomCTA';
import DetailHeader from '@/components/detail/DetailHeader';
import PriceInfo from '@/components/detail/PriceInfo';
import ProductInfo from '@/components/detail/ProductInfo';
import ReviewList from '@/components/detail/ReviewList';
import ReviewReportSheet from '@/components/detail/ReviewReportSheet';
import ReviewSummary from '@/components/detail/ReviewSummary';
import SpecList from '@/components/detail/SpecList';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';
import Spinner from '@/components/common/Spinner';
import { colors } from '@/constants/colors';
import { useAlbumDetail } from '@/hooks/albums';
import { useMe } from '@/hooks/me';
import {
  useAlbumReviews,
  useDeleteReview,
  useReportReview,
  useMyReviewForAlbum,
  useToggleReviewLike,
} from '@/hooks/reviews';
import { useToggleWishlist, useWishlistItems } from '@/hooks/wishlist';
import { confirm } from '@/lib/confirm';
import { useGoBack } from '@/lib/navigation';

const formatDate = (value: string) => value.replaceAll('-', '.');
const formatWon = (value: number) => `${value.toLocaleString('ko-KR')}원`;

const toReviewDistribution = (ratingDistribution: Record<string, number> = {}) => {
  const total = Object.values(ratingDistribution).reduce((sum, count) => sum + count, 0);

  return [5, 4, 3, 2, 1].map((score) => {
    const count = ratingDistribution[String(score)] ?? 0;
    return { score, percent: total > 0 ? Math.round((count / total) * 100) : 0 };
  });
};

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const goBack = useGoBack();
  const aladinItemId = Number(id);
  const [sort, setSort] = useState<ReviewSort>('LATEST');

  const album = useAlbumDetail(aladinItemId);
  const reviews = useAlbumReviews(aladinItemId, sort);
  const me = useMe();
  const wishlist = useWishlistItems();
  const toggleWishlist = useToggleWishlist();
  const toggleLike = useToggleReviewLike(aladinItemId, sort);
  const removeReview = useDeleteReview(aladinItemId);
  const reportReview = useReportReview(aladinItemId);
  const [reportTarget, setReportTarget] = useState<ReviewItem | null>(null);
  const myReview = useMyReviewForAlbum(aladinItemId);

  // 컬렉션 응답의 앨범에는 albumId가 없고 aladinItemId만 온다
  const isWishlisted = (wishlist.data?.items ?? []).some(
    (item) => getCollectionAlbumAladinItemId(item.album) === aladinItemId,
  );

  const specItems = useMemo(() => {
    const data = album.data;
    if (!data) return [];

    return [
      data.description,
      data.publisher ? `출판사: ${data.publisher}` : undefined,
      data.categoryName ? `카테고리: ${data.categoryName}` : undefined,
      data.isbn13 ? `ISBN13: ${data.isbn13}` : undefined,
      data.stockStatus ? `재고 상태: ${data.stockStatus}` : undefined,
    ].filter((item): item is string => Boolean(item));
  }, [album.data]);

  const handleToggleWishlist = () => {
    // 하트를 누르면 바로 등록·취소한다. 채워진 빨간 하트로 등록 상태를 보여준다.
    if (!album.data || toggleWishlist.isPending) return;

    toggleWishlist.mutate(
      { aladinItemId, isWishlisted, purchasePrice: album.data.priceSales },
      {
        onError: () =>
          Alert.alert(
            '실패',
            isWishlisted ? '위시리스트 삭제에 실패했습니다.' : '위시리스트 등록에 실패했습니다.',
          ),
      },
    );
  };

  const handleOpenProduct = () => {
    const productUrl = album.data?.productUrl;
    if (!productUrl) return;
    void WebBrowser.openBrowserAsync(productUrl);
  };

  const handleReportReview = (reason: ReviewReportReason, detail: string) => {
    if (!reportTarget || reportReview.isPending) return;
    reportReview.mutate(
      { reviewId: reportTarget.reviewId, reason, detail },
      {
        onSuccess: () => {
          setReportTarget(null);
          Alert.alert('신고 접수', '신고가 접수됐어요. 검토 후 조치할게요.');
        },
        onError: (error) => {
          const status = error instanceof ApiError ? error.status : undefined;
          if (status === 404) {
            setReportTarget(null);
            Alert.alert('알림', '이미 삭제된 리뷰예요.');
          } else if (error instanceof ApiError && error.errorCode === 'CANNOT_REPORT_OWN_REVIEW') {
            Alert.alert('알림', '내 리뷰는 신고할 수 없어요.');
          } else {
            Alert.alert('실패', '신고에 실패했습니다. 잠시 후 다시 시도해 주세요.');
          }
        },
      },
    );
  };

  const handleDeleteReview = async (review: ReviewItem) => {
    const ok = await confirm('리뷰를 삭제하시겠습니까?');
    if (!ok) return;

    removeReview.mutate(review.reviewId, {
      onError: () => Alert.alert('실패', '리뷰 삭제에 실패했습니다.'),
    });
  };

  if (!Number.isFinite(aladinItemId) || album.isError) {
    // 잘못된 id는 다시 시도해도 같으므로 버튼을 띄우지 않는다.
    const canRetry = Number.isFinite(aladinItemId);
    const status = album.error instanceof ApiError ? album.error.status : undefined;

    return (
      <View className="flex-1 bg-page">
        <DetailHeader onBack={() => goBack()} />
        <View className="items-center px-5 pt-20">
          <Text className="text-center text-sm text-gray-500">
            음반 상세 정보를 불러오지 못했습니다.
          </Text>
          {status !== undefined ? (
            <Text className="mt-1 text-center text-xs text-gray-400">오류 코드 {status}</Text>
          ) : null}
          {canRetry ? (
            <Pressable
              onPress={() => void album.refetch()}
              disabled={album.isFetching}
              accessibilityRole="button"
              accessibilityState={{ disabled: album.isFetching, busy: album.isFetching }}
              className={`mt-5 h-10 flex-row items-center justify-center gap-2 rounded-2xl bg-black px-5 ${album.isFetching ? 'opacity-50' : ''}`}>
              {album.isFetching ? <Spinner color={colors.white} /> : null}
              <Text className="text-sm font-semibold text-white">다시 시도</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  if (album.isPending) {
    return (
      <View className="flex-1 bg-page">
        {/* AlbumHero · ProductInfo · PriceInfo와 같은 자리 */}
        <SkeletonGroup className="flex-1">
          <View className="h-[280px] items-center justify-center bg-[#E4DCF3]">
            <Skeleton className="h-[150px] w-[150px] rounded-2xl bg-black/10" />
          </View>
          <View className="-mt-6 rounded-t-3xl bg-white px-5 pb-4 pt-5">
            <View className="flex-row items-center gap-2">
              <Skeleton className="h-4 w-10 rounded-full" />
              <Skeleton className="h-4 w-8 rounded-full" />
              <Skeleton className="h-4 w-14 rounded-full" />
            </View>
            <Skeleton className="mb-1 mt-4 h-5 w-56" />
            <Skeleton className="mb-[3px] mt-[7px] h-3.5 w-28" />
          </View>
          <View className="flex-1 bg-white px-5 pb-5">
            <View className="flex-row justify-between border-b border-t border-gray-100 py-4">
              <View>
                <Skeleton className="my-0.5 h-3 w-10" />
                <Skeleton className="mb-[3px] mt-[7px] h-3.5 w-20" />
              </View>
              <View className="items-end">
                <Skeleton className="my-0.5 h-3 w-8" />
                <Skeleton className="mb-1 mt-2 h-5 w-28" />
              </View>
            </View>
          </View>
        </SkeletonGroup>
        <DetailHeader onBack={() => goBack()} />
      </View>
    );
  }

  const data = album.data;
  const summary = data.reviewSummary;

  return (
    <View className="flex-1 bg-page">
      <ScrollView showsVerticalScrollIndicator={false}>
        <AlbumHero coverAlt={data.title} coverImageUrl={data.coverImageUrl} />
        <ProductInfo
          status={data.stockStatus || 'NEW'}
          format={data.mediaType}
          genre={data.categoryName}
          title={data.title}
          artist={data.artistName}
        />
        <PriceInfo
          releaseDate={formatDate(data.releaseDate)}
          originalPrice={formatWon(data.priceStandard)}
          price={formatWon(data.priceSales)}
        />
        <SpecList items={specItems} />
        <ReviewSummary
          rating={summary?.averageRating ?? 0}
          totalReviews={summary?.ratingCount ?? 0}
          distribution={toReviewDistribution(summary?.ratingDistribution)}
          hasMyReview={Boolean(myReview.data)}
          onWriteReview={() => {
            // 이미 쓴 리뷰가 있으면 새로 쓰지 않고 그 리뷰를 불러와 수정한다
            const mine = myReview.data;
            if (mine) {
              router.push({
                pathname: '/review/edit/[reviewId]',
                params: {
                  reviewId: String(mine.reviewId),
                  albumId: String(aladinItemId),
                  rating: String(mine.rating),
                  content: mine.content,
                },
              });
              return;
            }
            router.push({ pathname: '/review/write/[id]', params: { id: String(aladinItemId) } });
          }}
        />
        <ReviewList
          items={reviews.data?.items ?? []}
          sort={sort}
          currentUserId={me.data?.subject}
          isPending={reviews.isPending}
          isError={reviews.isError}
          onSortChange={setSort}
          onToggleLike={(review) => toggleLike.mutate(review)}
          onEdit={(review) =>
            router.push({
              pathname: '/review/edit/[reviewId]',
              params: {
                reviewId: String(review.reviewId),
                albumId: String(aladinItemId),
                rating: String(review.rating),
                content: review.content,
              },
            })
          }
          onDelete={handleDeleteReview}
          onReport={setReportTarget}
        />
      </ScrollView>
      <ReviewReportSheet
        visible={reportTarget !== null}
        submitting={reportReview.isPending}
        onClose={() => setReportTarget(null)}
        onSubmit={handleReportReview}
      />

      <DetailHeader
        onBack={() => goBack()}
        onToggleLike={handleToggleWishlist}
        onOpenProduct={handleOpenProduct}
        liked={isWishlisted}
        likeDisabled={toggleWishlist.isPending}
      />
      <BottomCTA
        label="내 컬렉션에 추가하기"
        onPress={() =>
          router.push({ pathname: '/collection/add/[id]', params: { id: String(aladinItemId) } })
        }
      />
    </View>
  );
}
