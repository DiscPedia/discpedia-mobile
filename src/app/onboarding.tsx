import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FirstAlbumStep from '@/components/onboarding/FirstAlbumStep';
import PushPermissionStep from '@/components/onboarding/PushPermissionStep';
import { FavoriteArtistPickerSkeleton } from '@/components/recommand/ArtistGridSkeleton';
import FavoriteArtistPicker from '@/components/recommand/FavoriteArtistPicker';
import { useFavoriteArtists } from '@/hooks/artists';
import { shouldAskPushPermission } from '@/lib/push';
import { useAuthStore } from '@/stores/auth';

type Step = 'artists' | 'push' | 'firstAlbum';

/**
 * 첫 가입 직후의 온보딩 (웹 /recommand 온보딩 → /welcome 대응). 뒤로 갈 곳이 없어 상단바가 없다.
 *
 * 1. 관심 아티스트 선택
 * 2. 알림 받기 안내 — 권한을 아직 묻지 않은 기기에서만. 고른 아티스트의 신보를 알려 준다는
 *    맥락에서 묻는다 (로그인하자마자 시스템 권한 창이 뜨지 않게 한다).
 * 3. 첫 음반 등록 안내 — 검색하러 가거나 건너뛴다.
 *
 * 끝나면 온보딩 플래그를 내려 루트 가드가 탭을 연다.
 */
export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const favorites = useFavoriteArtists();
  const [step, setStep] = useState<Step>('artists');

  const afterArtists = async () => {
    const ask = await shouldAskPushPermission().catch(() => false);
    setStep(ask ? 'push' : 'firstAlbum');
  };

  const finish = (keyword?: string) => {
    useAuthStore.getState().setNeedsOnboarding(false);
    if (keyword === undefined) return;
    // 가드가 탭을 연 다음에 탐색 탭으로 옮긴다.
    setTimeout(() => {
      router.replace(keyword ? { pathname: '/search', params: { q: keyword } } : '/search');
    }, 0);
  };

  return (
    <View className="flex-1 bg-page" style={{ paddingTop: insets.top }}>
      {step === 'artists' ? (
        favorites.isPending ? (
          <FavoriteArtistPickerSkeleton />
        ) : (
          <FavoriteArtistPicker
            initialSelectedIds={(favorites.data ?? []).map((item) => item.artistId)}
            completeOnboarding
            onSaved={() => void afterArtists()}
          />
        )
      ) : null}
      {step === 'push' ? <PushPermissionStep onDone={() => setStep('firstAlbum')} /> : null}
      {step === 'firstAlbum' ? (
        <FirstAlbumStep onSearch={(keyword) => finish(keyword)} onSkip={() => finish()} />
      ) : null}
    </View>
  );
}
