import { type Href, useRouter } from 'expo-router';
import { useCallback } from 'react';

/**
 * 뒤로 가기. 이전 화면이 있으면 돌아가고(탭 화면은 그대로 살아 있어 검색어 등이 남는다),
 * 알림 탭·딥링크로 바로 들어와 이전 화면이 없으면 fallback(기본 홈)으로 간다.
 * 그냥 router.back()을 쓰면 이전 화면이 없을 때 아무 일도 일어나지 않는다.
 */
export const useGoBack = (fallback: Href = '/') => {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
  }, [fallback, router]);
};
