import '@/global.css';

import { Raleway_300Light, useFonts } from '@expo-google-fonts/raleway';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import PushBanner from '@/components/notification/PushBanner';
import { usePushNotifications } from '@/hooks/push';
import { createQueryClient } from '@/lib/query-client';
import { useAuthStore } from '@/stores/auth';

SplashScreen.preventAutoHideAsync();

/** 로그인했을 때만 렌더한다. Stack 아래에 두어 알림 탭으로 화면을 열 때 라우터가 준비돼 있게 한다. */
function PushNotifications() {
  usePushNotifications();
  return <PushBanner />;
}

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const hydrated = useAuthStore((s) => s.hydrated);
  const isLoggedIn = useAuthStore((s) => s.accessToken !== null);
  const needsOnboarding = useAuthStore((s) => s.needsOnboarding);
  const [fontsLoaded] = useFonts({ Raleway_300Light });
  const ready = hydrated && fontsLoaded;

  useEffect(() => {
    void useAuthStore.getState().hydrate();
  }, []);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  // 로그아웃(직접 또는 만료)되면 이전 계정의 화면 데이터를 비운다.
  useEffect(() => {
    if (!isLoggedIn) queryClient.clear();
  }, [isLoggedIn, queryClient]);

  // 토큰·폰트가 준비되기 전에는 스플래시를 유지한다.
  if (!ready) return null;

  // 웹의 ProtectedRoute 대응. 새 화면은 반드시 아래 블록 중 하나에 등록한다
  // (Stack에 등록하지 않은 라우트는 guard 없이 열린다).
  // 첫 가입 직후에는 온보딩만 열려 있어 로그인하면 그리로 가고, 저장하면 온보딩이 닫히며
  // 첫 화면(탭)으로 간다. 기존 가입자는 온보딩 없이 바로 탭으로 간다.
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={isLoggedIn && needsOnboarding}>
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected guard={isLoggedIn && !needsOnboarding}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="detail/[id]" />
          <Stack.Screen name="new-releases" />
          <Stack.Screen name="used-albums" />
          <Stack.Screen name="review/write/[id]" />
          <Stack.Screen name="review/edit/[reviewId]" />
          <Stack.Screen name="collection/add/[id]" />
          <Stack.Screen name="collection/[collectionItemId]" />
          <Stack.Screen name="my-review" />
          <Stack.Screen name="recommand" />
          <Stack.Screen name="portfolio" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="notification-settings" />
          <Stack.Screen name="ai-chat" />
          <Stack.Screen name="ai-chats" />
        </Stack.Protected>
        <Stack.Protected guard={!isLoggedIn}>
          <Stack.Screen name="login" />
          <Stack.Screen name="oauth-callback" />
        </Stack.Protected>
      </Stack>
      {isLoggedIn ? <PushNotifications /> : null}
    </QueryClientProvider>
  );
}
