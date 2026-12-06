import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { subscribePush, syncPushRegistration } from '@/lib/push';
import { usePushBannerStore } from '@/stores/push-banner';

import { notificationKeys } from './notifications';

const sync = () =>
  syncPushRegistration().catch((err) => console.error('[push] 기기 등록 실패', err));

/**
 * 로그인 상태에서만 쓴다 (루트 레이아웃이 로그인했을 때만 렌더한다).
 * - 로그인 직후와 앱이 다시 켜질 때 권한·기기 등록을 맞춘다 (권한 철회도 여기서 잡는다).
 * - 알림을 탭하면 음반 상세를 연다.
 * - 앱을 보는 중에 푸시가 오면 알림함·안 읽은 수를 새로 불러오고, 화면 위에 배너로 보여준다.
 */
export const usePushNotifications = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const showBanner = usePushBannerStore((s) => s.show);

  useEffect(() => {
    void sync();

    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') void sync();
    });

    const unsubscribe = subscribePush({
      onOpenAlbum: (albumId) =>
        router.push({ pathname: '/detail/[id]', params: { id: String(albumId) } }),
      onForegroundMessage: (push) => {
        showBanner(push);
        void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      },
    });

    return () => {
      appState.remove();
      unsubscribe();
    };
  }, [router, queryClient, showBanner]);
};
