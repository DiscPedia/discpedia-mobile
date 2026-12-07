import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FavoriteArtistPicker from '@/components/recommand/FavoriteArtistPicker';
import { useFavoriteArtists } from '@/hooks/artists';
import { useAuthStore } from '@/stores/auth';

/**
 * 첫 가입 직후 관심 아티스트 선택 (웹 /recommand 온보딩 대응). 뒤로 갈 곳이 없어 상단바가 없다.
 * 저장하면 온보딩 플래그를 내려 루트 가드가 탭(홈)으로 보낸다.
 */
export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const favorites = useFavoriteArtists();

  return (
    <View className="flex-1 bg-[#F5F5F6]" style={{ paddingTop: insets.top }}>
      {favorites.isPending ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-sm text-[#8B8B93]">아티스트 불러오는 중...</Text>
        </View>
      ) : (
        <FavoriteArtistPicker
          initialSelectedIds={(favorites.data ?? []).map((item) => item.artistId)}
          completeOnboarding
          onSaved={() => useAuthStore.getState().setNeedsOnboarding(false)}
        />
      )}
    </View>
  );
}
