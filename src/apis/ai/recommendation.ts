import type { ApiResponse } from '../commontype';
import { call } from '../auth/ApiService';
import type { MediaType } from '../collection/collection';

/**
 * AI 추천 카드. 주간 추천과 대화 답변이 같은 형식을 쓴다.
 * `albumId`는 알라딘 상품 ID라서 음반 상세(`/detail/:id`)에 그대로 쓴다.
 */
export type AiRecommendationCard = {
  albumId: number;
  title: string;
  artistName: string;
  coverImageUrl: string | null;
  mediaType: MediaType | null;
  /** 원화. 확인되지 않으면 null */
  salePrice: number | null;
  usedPrice: number | null;
  /** 중고가를 관측한 날짜 (YYYY-MM-DD). 중고가가 있을 때만 */
  usedPriceObservedDate: string | null;
  reason: string | null;
  wishlisted: boolean;
};

/**
 * - NOT_GENERATED: 아직 만든 추천이 없다 (weekStart·generatedAt·tasteSummary가 null, items는 빈 배열)
 * - READY: 보여줄 카드가 있다
 * - NO_MATCH: 확인된 후보가 없거나 모든 카드를 숨겼다
 */
export type AiRecommendationStatus = 'NOT_GENERATED' | 'READY' | 'NO_MATCH';

export type AiWeeklyRecommendation = {
  status: AiRecommendationStatus;
  /** 추천 주차의 월요일 (한국시간, YYYY-MM-DD) */
  weekStart: string | null;
  generatedAt: string | null;
  /** true면 이전 주차의 마지막 성공 결과다 */
  stale: boolean;
  tasteSummary: string | null;
  tasteTags: string[];
  analysisCounts: { owned: number; reviews: number; wishlist: number };
  items: AiRecommendationCard[];
};

/** GET /api/v1/ai/recommendations/current?limit= (1~5, 홈은 3) */
export const getCurrentRecommendations = async (limit = 5): Promise<AiWeeklyRecommendation> => {
  const res = (await call(
    `/api/v1/ai/recommendations/current?limit=${limit}`,
    'GET',
  )) as ApiResponse<AiWeeklyRecommendation>;
  return res.data;
};

/**
 * POST /api/v1/ai/recommendations/refresh — 최초 추천 또는 이번 주 취향 재분석.
 * 모델을 호출해서 몇 초 걸린다. 동시 요청이면 409 AI_RECOMMENDATION_REFRESH_CONFLICT.
 * 응답은 limit 없이 전체(최대 5장)라서 홈에서 쓰려면 잘라서 쓴다.
 */
export const refreshRecommendations = async (): Promise<AiWeeklyRecommendation> => {
  const res = (await call(
    '/api/v1/ai/recommendations/refresh',
    'POST',
  )) as ApiResponse<AiWeeklyRecommendation>;
  return res.data;
};

/** PUT /api/v1/ai/recommendations/feedback/{albumId} — 내 추천에서 음반을 숨긴다 */
export const dismissRecommendation = async (albumId: number): Promise<void> => {
  await call(`/api/v1/ai/recommendations/feedback/${albumId}`, 'PUT', {
    action: 'DISMISSED',
  });
};
