import { call } from './auth/ApiService';
import type { ApiResponse, PageResponse } from './commontype';

export type CreateReviewRequest = {
  rating: number;
  content: string;
};

export type ReviewMutationResponse = {
  reviewId: number;
  albumId: number;
  rating: number;
  content: string;
  createdAt: string;
};

export type ReviewSort = 'LATEST' | 'RATING_DESC' | 'RATING_ASC';

export type ReviewWriter = {
  userId: string;
  nickname: string;
  profileInitial: string;
};

export type ReviewItem = {
  reviewId: number;
  writer: ReviewWriter;
  rating: number;
  content: string;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
  createdAt: string;
};

export type ReviewLikeResponse = {
  reviewId: number;
  likeCount: number;
  likedByMe: boolean;
};

export type ReviewListParams = {
  sort?: ReviewSort;
  page?: number;
  size?: number;
};

const toQueryString = (params: ReviewListParams) => {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      search.set(key, String(value));
    }
  });

  const query = search.toString();
  return query ? `?${query}` : '';
};

export const createReview = async (
  aladinItemId: number,
  request: CreateReviewRequest,
): Promise<ReviewMutationResponse> => {
  const res = (await call(
    `/api/v1/albums/${aladinItemId}/reviews`,
    'POST',
    request,
  )) as ApiResponse<ReviewMutationResponse>;

  return res.data;
};

export const getAlbumReviews = async (
  aladinItemId: number,
  params: ReviewListParams = {},
): Promise<PageResponse<ReviewItem>> => {
  const query = toQueryString(params);
  const res = (await call(`/api/v1/albums/${aladinItemId}/reviews${query}`, 'GET')) as ApiResponse<
    PageResponse<ReviewItem>
  >;

  return res.data;
};

export const likeReview = async (reviewId: number): Promise<ReviewLikeResponse> => {
  const res = (await call(
    `/api/v1/reviews/${reviewId}/like`,
    'PUT',
  )) as ApiResponse<ReviewLikeResponse>;

  return res.data;
};

export const unlikeReview = async (reviewId: number): Promise<ReviewLikeResponse> => {
  const res = (await call(
    `/api/v1/reviews/${reviewId}/like`,
    'DELETE',
  )) as ApiResponse<ReviewLikeResponse>;

  return res.data;
};

export const updateReview = async (
  reviewId: number,
  request: CreateReviewRequest,
): Promise<ReviewMutationResponse> => {
  const res = (await call(
    `/api/v1/reviews/${reviewId}`,
    'PATCH',
    request,
  )) as ApiResponse<ReviewMutationResponse>;

  return res.data;
};

export const deleteReview = async (reviewId: number): Promise<void> => {
  await call(`/api/v1/reviews/${reviewId}`, 'DELETE');
};

/** 리뷰 신고 사유 (서버 enum과 같다) */
export type ReviewReportReason = 'SPAM' | 'ABUSE' | 'SEXUAL' | 'PERSONAL_INFO' | 'OTHER';

export type ReviewReportResponse = {
  reportId: number;
  /** 신고가 쌓여 모든 사용자에게 숨겨졌는지 */
  hidden: boolean;
};

/** 리뷰 신고. 같은 리뷰를 다시 신고해도 한 번으로 친다. 신고한 리뷰는 내 목록에서 사라진다. */
export const reportReview = async (
  reviewId: number,
  reason: ReviewReportReason,
  detail?: string,
): Promise<ReviewReportResponse> => {
  const trimmed = detail?.trim();
  const res = (await call(`/api/v1/reviews/${reviewId}/reports`, 'POST', {
    reason,
    detail: trimmed ? trimmed : null,
  })) as ApiResponse<ReviewReportResponse>;

  return res.data;
};
