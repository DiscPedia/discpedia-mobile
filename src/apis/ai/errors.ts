import { ApiError } from '../auth/ApiService';

/** 모델·카탈로그 장애로 서버가 503과 함께 주는 오류 코드 */
const UNAVAILABLE_CODES = new Set([
  'AI_MODEL_NOT_CONFIGURED',
  'AI_MODEL_UNAVAILABLE',
  'AI_MODEL_INVALID_OUTPUT',
  'AI_CATALOG_UNAVAILABLE',
]);

export const isApiErrorCode = (error: unknown, code: string) =>
  error instanceof ApiError && error.errorCode === code;

/** AI 요청 실패를 사용자에게 보여줄 문구로 바꾼다. */
export const aiErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    if (error.errorCode && UNAVAILABLE_CODES.has(error.errorCode)) {
      return 'AI 추천을 잠시 사용할 수 없어요. 잠시 후 다시 시도해 주세요.';
    }
    if (error.status === 401) {
      return '로그인이 필요해요. 다시 로그인해 주세요.';
    }
  }
  return 'AI와 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.';
};
