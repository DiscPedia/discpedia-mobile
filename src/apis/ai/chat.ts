import type { ApiResponse, PageResponse } from '../commontype';
import { call } from '../auth/ApiService';
import type { MediaType } from '../collection/collection';
import type { AiRecommendationCard } from './recommendation';

/** 서버가 질문에서 읽어낸 검색 조건 */
export type AiSearchCriteria = {
  mediaType: MediaType | null;
  maxPrice: number | null;
  usedOnly: boolean | null;
  genre: string | null;
  region: 'DOMESTIC' | 'INTERNATIONAL' | null;
  mood: string | null;
};

/** AI 답변 한 번. 조건에 맞는 상품이 없으면 items가 비고 reply에 이유나 확인 질문이 담긴다. */
export type AiChatResponse = {
  reply: string;
  criteria: AiSearchCriteria | null;
  items: AiRecommendationCard[];
  /** 이어서 물어볼 만한 질문 문구 */
  suggestedReplies: string[];
};

export type AiConversation = {
  conversationId: string;
  lastTurnNumber: number;
  createdAt: string;
  updatedAt: string;
};

/** 질문과 답변 한 쌍. 순번은 1부터 시작한다. */
export type AiConversationTurn = {
  turnNumber: number;
  clientMessageId: string;
  text: string;
  response: AiChatResponse;
  createdAt: string;
};

/** 질문 최대 길이 (서버 검증과 같다) */
export const AI_MESSAGE_MAX_LENGTH = 500;

/** POST /api/v1/ai/conversations — 새 대화방 */
export const createConversation = async (): Promise<AiConversation> => {
  const res = (await call('/api/v1/ai/conversations', 'POST')) as ApiResponse<AiConversation>;
  return res.data;
};

/** GET /api/v1/ai/conversations — 내 대화방, 최근 갱신순 */
export const getConversations = async (
  page = 0,
  size = 20,
): Promise<PageResponse<AiConversation>> => {
  const res = (await call(
    `/api/v1/ai/conversations?page=${page}&size=${size}`,
    'GET',
  )) as ApiResponse<PageResponse<AiConversation>>;
  return res.data;
};

/** GET /api/v1/ai/conversations/{id}/messages — 최근 순번부터 (size 최대 50) */
export const getConversationMessages = async (
  conversationId: string,
  page = 0,
  size = 50,
): Promise<PageResponse<AiConversationTurn>> => {
  const res = (await call(
    `/api/v1/ai/conversations/${conversationId}/messages?page=${page}&size=${size}`,
    'GET',
  )) as ApiResponse<PageResponse<AiConversationTurn>>;
  return res.data;
};

/**
 * POST /api/v1/ai/conversations/{id}/messages — 질문을 보내고 한 턴을 저장한다.
 * 같은 질문을 다시 보낼 때는 같은 clientMessageId를 써야 중복 저장되지 않는다.
 * - 409 AI_CONVERSATION_CHANGED: 다른 턴이 먼저 저장됨 → 기록을 다시 읽고 재시도
 * - 503 AI_MODEL_*: 모델·카탈로그 장애
 */
export const sendConversationMessage = async (
  conversationId: string,
  clientMessageId: string,
  text: string,
): Promise<AiConversationTurn> => {
  const res = (await call(`/api/v1/ai/conversations/${conversationId}/messages`, 'POST', {
    clientMessageId,
    text,
  })) as ApiResponse<AiConversationTurn>;
  return res.data;
};
