import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { isApiErrorCode } from '@/apis/ai/errors';
import {
  dismissRecommendation,
  getCurrentRecommendations,
  refreshRecommendations,
  type AiWeeklyRecommendation,
} from '@/apis/ai/recommendation';

export const aiKeys = {
  all: ['ai'] as const,
  weekly: (limit: number) => ['ai', 'weekly', limit] as const,
};

/** 주간 AI 추천. 추천이 없어도 자동으로 분석하지 않는다 (useRefreshRecommendations로 버튼에서만). */
export const useWeeklyRecommendations = (limit: number) =>
  useQuery({
    queryKey: aiKeys.weekly(limit),
    queryFn: () => getCurrentRecommendations(limit),
  });

/**
 * 취향 분석(모델 호출, 몇 초 걸린다). 결과는 최대 5장이라 limit에 맞춰 잘라 캐시에 넣는다.
 * 다른 요청이 같은 주 결과를 먼저 만들었으면(409) 실패로 보지 않고 조회를 다시 한다.
 */
export const useRefreshRecommendations = (limit: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      try {
        return await refreshRecommendations();
      } catch (error) {
        if (isApiErrorCode(error, 'AI_RECOMMENDATION_REFRESH_CONFLICT')) return null;
        throw error;
      }
    },
    onSuccess: (data) => {
      if (data) {
        queryClient.setQueryData<AiWeeklyRecommendation>(aiKeys.weekly(limit), {
          ...data,
          items: data.items.slice(0, limit),
        });
      }
      return queryClient.invalidateQueries({ queryKey: aiKeys.all });
    },
  });
};

/** 카드를 바로 빼고(낙관적 업데이트), 서버에서 숨긴 뒤 다음 추천으로 채운다. 실패하면 되돌린다. */
export const useDismissRecommendation = (limit: number) => {
  const queryClient = useQueryClient();
  const key = aiKeys.weekly(limit);
  return useMutation({
    mutationFn: dismissRecommendation,
    onMutate: async (albumId: number) => {
      await queryClient.cancelQueries({ queryKey: key });
      const prev = queryClient.getQueryData<AiWeeklyRecommendation>(key);
      if (prev) {
        queryClient.setQueryData<AiWeeklyRecommendation>(key, {
          ...prev,
          items: prev.items.filter((item) => item.albumId !== albumId),
        });
      }
      return { prev };
    },
    onError: (_err, _albumId, context) => {
      if (context?.prev) queryClient.setQueryData(key, context.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: aiKeys.all }),
  });
};
