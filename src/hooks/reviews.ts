import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { PageResponse } from '@/apis/commontype';
import {
  createReview,
  deleteReview,
  getAlbumReviews,
  likeReview,
  reportReview,
  unlikeReview,
  updateReview,
  type CreateReviewRequest,
  type ReviewItem,
  type ReviewReportReason,
  type ReviewSort,
} from '@/apis/review';
import { findMyReviewForAlbum } from '@/apis/mypage/myreview';

export const reviewKeys = {
  album: (aladinItemId: number) => ['reviews', aladinItemId] as const,
  /** album 키 아래에 둬서 리뷰 작성·수정·삭제 때 함께 갱신된다 */
  mine: (aladinItemId: number) => ['reviews', aladinItemId, 'mine'] as const,
  albumSorted: (aladinItemId: number, sort: ReviewSort) => ['reviews', aladinItemId, sort] as const,
};

export const useAlbumReviews = (aladinItemId: number, sort: ReviewSort) =>
  useQuery({
    queryKey: reviewKeys.albumSorted(aladinItemId, sort),
    queryFn: () => getAlbumReviews(aladinItemId, { sort, page: 0, size: 20 }),
    enabled: Number.isFinite(aladinItemId),
  });

const patchReview = (
  page: PageResponse<ReviewItem> | undefined,
  reviewId: number,
  patch: (item: ReviewItem) => ReviewItem,
) =>
  page
    ? {
        ...page,
        items: page.items.map((item) => (item.reviewId === reviewId ? patch(item) : item)),
      }
    : page;

/** 웹과 같이 좋아요는 화면에 먼저 반영하고, 실패하면 되돌린다. */
export const useToggleReviewLike = (aladinItemId: number, sort: ReviewSort) => {
  const queryClient = useQueryClient();
  const queryKey = reviewKeys.albumSorted(aladinItemId, sort);

  return useMutation({
    mutationFn: (review: ReviewItem) =>
      review.likedByMe ? unlikeReview(review.reviewId) : likeReview(review.reviewId),
    onMutate: async (review) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<PageResponse<ReviewItem>>(queryKey);

      queryClient.setQueryData<PageResponse<ReviewItem>>(queryKey, (page) =>
        patchReview(page, review.reviewId, (item) => ({
          ...item,
          likedByMe: !item.likedByMe,
          likeCount: item.likedByMe ? Math.max(0, item.likeCount - 1) : item.likeCount + 1,
        })),
      );

      return { previous };
    },
    onError: (_error, _review, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: (data) => {
      queryClient.setQueryData<PageResponse<ReviewItem>>(queryKey, (page) =>
        patchReview(page, data.reviewId, (item) => ({
          ...item,
          likeCount: data.likeCount,
          likedByMe: data.likedByMe,
        })),
      );
    },
  });
};

/** 리뷰가 바뀌면 목록과 별점 요약(앨범 상세)이 함께 바뀐다. */
const useReviewInvalidation = (aladinItemId: number) => {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: reviewKeys.album(aladinItemId) });
    void queryClient.invalidateQueries({ queryKey: ['aladin', 'detail', aladinItemId] });
  };
};

export const useDeleteReview = (aladinItemId: number) => {
  const invalidate = useReviewInvalidation(aladinItemId);

  return useMutation({
    mutationFn: (reviewId: number) => deleteReview(reviewId),
    onSuccess: invalidate,
  });
};

export const useCreateReview = (aladinItemId: number) => {
  const invalidate = useReviewInvalidation(aladinItemId);

  return useMutation({
    mutationFn: (request: CreateReviewRequest) => createReview(aladinItemId, request),
    onSuccess: invalidate,
  });
};

export const useUpdateReview = (aladinItemId: number) => {
  const invalidate = useReviewInvalidation(aladinItemId);

  return useMutation({
    mutationFn: ({ reviewId, ...request }: CreateReviewRequest & { reviewId: number }) =>
      updateReview(reviewId, request),
    onSuccess: invalidate,
  });
};

/** 이 앨범에 내가 쓴 리뷰 (없으면 null). 있으면 상세의 '리뷰 작성하기'가 '리뷰 수정하기'가 된다. */
export const useMyReviewForAlbum = (aladinItemId: number) =>
  useQuery({
    queryKey: reviewKeys.mine(aladinItemId),
    queryFn: () => findMyReviewForAlbum(aladinItemId),
    enabled: Number.isFinite(aladinItemId),
  });

/**
 * 리뷰 신고. 서버가 신고한 리뷰를 내 목록에서 빼므로, 캐시에서도 바로 지우고 다시 받아온다.
 */
export const useReportReview = (aladinItemId: number) => {
  const queryClient = useQueryClient();
  const invalidate = useReviewInvalidation(aladinItemId);

  return useMutation({
    mutationFn: ({
      reviewId,
      reason,
      detail,
    }: {
      reviewId: number;
      reason: ReviewReportReason;
      detail?: string;
    }) => reportReview(reviewId, reason, detail),
    onSuccess: (_data, { reviewId }) => {
      queryClient.setQueriesData<PageResponse<ReviewItem>>(
        { queryKey: reviewKeys.album(aladinItemId) },
        (page) =>
          page && Array.isArray(page.items)
            ? { ...page, items: page.items.filter((item) => item.reviewId !== reviewId) }
            : page,
      );
      invalidate();
    },
  });
};
