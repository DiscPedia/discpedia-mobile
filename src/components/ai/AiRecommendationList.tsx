import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, Text, View } from 'react-native';

import type { AiRecommendationCard } from '@/apis/ai/recommendation';
import { Image } from '@/components/ui/image';
import { getHighQualityCoverUrl } from '@/util/imageUtil';
import { ChevronRightIcon } from '@/components/common/icons';
import { colors } from '@/constants/colors';

type Props = {
  items: AiRecommendationCard[];
  onAlbumPress: (albumId: number) => void;
};

const formatPrice = (price: number | null) =>
  typeof price === 'number' ? `${price.toLocaleString('ko-KR')}원` : null;

/** 2026-11-23 → 11.23 */
const formatObservedDate = (date: string) => date.slice(5).replace('-', '.');

/** AI 답변에 붙는 추천 카드 목록 (웹 AiRecommendationList 대응) */
const AiRecommendationList = ({ items, onAlbumPress }: Props) => (
  <View className="mt-4 gap-2.5">
    {items.map((album, index) => {
      const salePrice = formatPrice(album.salePrice);
      const usedPrice = formatPrice(album.usedPrice);

      return (
        <Pressable
          key={`${album.albumId}-${index}`}
          onPress={() => onAlbumPress(album.albumId)}
          className="flex-row items-center gap-3 rounded-2xl bg-[#F6F7F9] p-3">
          <LinearGradient
            colors={['#83DED7', '#1F3550']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ width: 72, height: 72, borderRadius: 12, overflow: 'hidden' }}>
            {album.coverImageUrl ? (
              <Image
                source={{ uri: getHighQualityCoverUrl(album.coverImageUrl) }}
                contentFit="cover"
                className="h-full w-full"
              />
            ) : null}
          </LinearGradient>
          <View className="min-w-0 flex-1">
            <Text numberOfLines={1} className="text-sm font-bold text-[#161B25]">
              {album.title}
            </Text>
            <Text numberOfLines={1} className="mt-0.5 text-xs text-[#707784]">
              {album.artistName}
            </Text>
            {album.reason ? (
              <Text numberOfLines={2} className="mt-1 text-xs leading-4 text-[#707784]">
                {album.reason}
              </Text>
            ) : null}
            <View className="mt-1 flex-row flex-wrap items-center gap-1.5">
              {album.mediaType ? (
                <Text className="text-xs font-semibold text-info">{album.mediaType}</Text>
              ) : null}
              {salePrice ? (
                <Text className="text-xs font-semibold text-info">{salePrice}</Text>
              ) : null}
              {usedPrice ? (
                <Text className="text-xs font-semibold text-[#2F8F5B]">
                  중고 {usedPrice}
                  {album.usedPriceObservedDate
                    ? ` (${formatObservedDate(album.usedPriceObservedDate)} 기준)`
                    : ''}
                </Text>
              ) : null}
              {album.wishlisted ? (
                <Text className="overflow-hidden rounded-md bg-brand-soft px-1.5 py-0.5 text-[11px] font-semibold text-[#E2622A]">
                  위시리스트에 담음
                </Text>
              ) : null}
            </View>
          </View>
          <ChevronRightIcon size={16} color={colors.brand} />
        </Pressable>
      );
    })}
  </View>
);

export default AiRecommendationList;
