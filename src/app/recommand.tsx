import { Text, View } from 'react-native';

import BackHeader from '@/components/common/BackHeader';
import FavoriteArtistPicker from '@/components/recommand/FavoriteArtistPicker';
import { useFavoriteArtists } from '@/hooks/artists';
import { useGoBack } from '@/lib/navigation';

/** My 탭 > 관심 아티스트 관리. 첫 가입 온보딩은 onboarding 화면이 따로 맡는다. */
export default function RecommandScreen() {
  const goBack = useGoBack('/my-page');
  const favorites = useFavoriteArtists();

  return (
    <View className="flex-1 bg-[#F5F5F6]">
      <BackHeader title="관심 아티스트 관리" fallback="/my-page" />
      {favorites.isPending ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-sm text-[#8B8B93]">아티스트 불러오는 중...</Text>
        </View>
      ) : (
        <FavoriteArtistPicker
          initialSelectedIds={(favorites.data ?? []).map((item) => item.artistId)}
          completeOnboarding={false}
          showTitle={false}
          onSaved={goBack}
        />
      )}
    </View>
  );
}
