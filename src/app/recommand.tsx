import { View } from 'react-native';

import PageHeader from '@/components/common/PageHeader';
import { FavoriteArtistPickerSkeleton } from '@/components/recommand/ArtistGridSkeleton';
import FavoriteArtistPicker from '@/components/recommand/FavoriteArtistPicker';
import { useFavoriteArtists } from '@/hooks/artists';
import { useGoBack } from '@/lib/navigation';

/** My 탭 > 관심 아티스트 관리. 첫 가입 온보딩은 onboarding 화면이 따로 맡는다. */
export default function RecommandScreen() {
  const goBack = useGoBack('/my-page');
  const favorites = useFavoriteArtists();

  return (
    <View className="flex-1 bg-page">
      <PageHeader title="관심 아티스트 관리" fallback="/my-page" />
      {favorites.isPending ? (
        <FavoriteArtistPickerSkeleton showTitle={false} />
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
