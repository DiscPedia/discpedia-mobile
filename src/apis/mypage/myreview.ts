import { call } from '../auth/ApiService';
import { unwrapPage } from '../apiResponse';
import type { PageResponse } from '../commontype';

/** GET /api/v1/me/reviews — MyReview */
export type MyReviewApiItem = {
  reviewId: number;
  album: {
    albumId: number;
    title: string;
    artistName: string;
    coverImageUrl: string;
  };
  rating: number;
  content: string;
  createdAt: string;
  /** 신고가 쌓여 다른 사용자에게 숨겨졌는지 (서버가 안 주면 false) */
  hidden?: boolean;
};

/** MyReviewPage UI용 */
export type MyReviewItem = {
  reviewId: number;
  album: {
    albumId: number;
    coverImageUrl: string;
    albumName: string;
    artistName: string;
  };
  rating: number;
  reviewDate: string;
  content: string;
  /** 신고 누적으로 다른 사용자에게 숨겨진 리뷰 */
  hidden: boolean;
};

const formatReviewDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
};

const toMyReviewItem = (item: MyReviewApiItem): MyReviewItem => ({
  reviewId: item.reviewId,
  album: {
    albumId: item.album.albumId,
    coverImageUrl: item.album.coverImageUrl,
    albumName: item.album.title,
    artistName: item.album.artistName,
  },
  rating: item.rating,
  reviewDate: formatReviewDate(item.createdAt),
  content: item.content,
  hidden: item.hidden ?? false,
});

export type GetMyReviewsParams = {
  page?: number;
  size?: number;
};

/** 내 리뷰 목록 */
export const getMyReviews = async (
  params: GetMyReviewsParams = {},
): Promise<PageResponse<MyReviewItem>> => {
  const page = params.page ?? 0;
  const size = params.size ?? 50;
  const res = await call(`/api/v1/me/reviews?page=${page}&size=${size}`, 'GET');
  const pageData = unwrapPage<MyReviewApiItem>(res);
  return {
    ...pageData,
    items: pageData.items.map(toMyReviewItem),
  };
};

/** @deprecated getMyReviews 사용 */
export const getMyReview = async (): Promise<MyReviewItem[]> => {
  const page = await getMyReviews();
  return page.items;
};

/** 내 리뷰를 찾을 때 최대 몇 페이지까지 볼지 (50개씩) */
const FIND_MAX_PAGES = 10;

/**
 * 내 리뷰 목록을 앞에서부터 넘기며 조건에 맞는 리뷰를 찾는다. 없으면 null.
 * 앨범별 내 리뷰를 바로 주는 API가 없어 /me/reviews를 쓴다 (한 앨범에 리뷰는 1개).
 */
export const findMyReview = async (
  predicate: (item: MyReviewItem) => boolean,
): Promise<MyReviewItem | null> => {
  for (let page = 0; page < FIND_MAX_PAGES; page += 1) {
    const result = await getMyReviews({ page, size: 50 });
    const found = result.items.find(predicate);
    if (found) return found;
    if (!result.hasNext) return null;
  }
  return null;
};

/** 이 앨범(알라딘 itemId)에 내가 쓴 리뷰. /me/reviews의 album.albumId가 알라딘 itemId다 */
export const findMyReviewForAlbum = (aladinItemId: number) =>
  findMyReview((item) => item.album.albumId === aladinItemId);
