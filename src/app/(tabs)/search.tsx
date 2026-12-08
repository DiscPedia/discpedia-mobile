import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import type { RecordItem } from '@/components/common/Record';
import RecordGrid from '@/components/common/RecordGrid';
import { useNewReleases, useSearchAlbums } from '@/hooks/albums';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { SearchIcon } from '@/components/common/icons';
import { useLocalSearchParams } from 'expo-router';

type AlbumLike = {
  aladinItemId: number;
  title: string;
  artistName: string;
  mediaType: string;
  releaseDate: string;
  coverImageUrl?: string;
};

/** 검색 결과는 신보가 아닐 수 있어 NEW 배지는 새로 나온 음반 목록에만 붙인다 */
const toRecordItem = (item: AlbumLike, label?: string): RecordItem => ({
  id: item.aladinItemId,
  label,
  format: item.mediaType,
  title: item.title,
  subtitle: item.artistName,
  date: item.releaseDate.replaceAll('-', '.'),
  coverImageUrl: item.coverImageUrl,
});

export default function SearchScreen() {
  // 가입 직후 첫 음반 등록 안내에서 검색어를 들고 넘어올 수 있다.
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [keyword, setKeyword] = useState(q ?? '');
  const debouncedKeyword = useDebouncedValue(keyword.trim());
  const isSearching = debouncedKeyword.length > 0;

  const search = useSearchAlbums(debouncedKeyword);
  const newReleases = useNewReleases({ page: 0, size: 20 });
  const source = isSearching ? search : newReleases;

  const items = (isSearching ? search.data?.items : newReleases.data?.items) ?? [];

  return (
    <View className="flex-1 bg-page">
      <RecordGrid
        items={items.map((item) => toRecordItem(item, isSearching ? undefined : 'NEW'))}
        isPending={source.isPending}
        isError={source.isError}
        errorText={
          isSearching ? '검색 결과를 불러오지 못했습니다.' : '새 음반 목록을 불러오지 못했습니다.'
        }
        emptyText={isSearching ? '검색 결과가 없습니다.' : '새로 나온 음반이 없습니다.'}
        ListHeaderComponent={
          <View className="gap-6 pb-6">
            <View className="flex-row items-center gap-3 rounded-full border border-gray-100 bg-white px-4 py-3 shadow-sm">
              <SearchIcon color="#99A1AF" />
              <TextInput
                value={keyword}
                onChangeText={setKeyword}
                placeholder="아티스트, 앨범명, 장르 검색"
                placeholderTextColor="#6b7280"
                returnKeyType="search"
                accessibilityLabel="음반 검색"
                className="flex-1 text-sm text-gray-900"
              />
            </View>
            <Text className="text-xl font-bold text-gray-900">
              {isSearching ? '검색 결과' : '새로 나온 음반'}
            </Text>
          </View>
        }
      />
    </View>
  );
}
