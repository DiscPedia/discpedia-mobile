import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Image } from '@/components/ui/image';
import { getHighQualityCoverUrl } from '@/util/imageUtil';

export type RecordItem = {
  id: number;
  /** 왼쪽 위 배지 (NEW·USED 등). 없으면 표시하지 않는다 */
  label?: string;
  format: string;
  title: string;
  subtitle: string;
  date: string;
  coverImageUrl?: string;
};

const Record = ({ item }: { item: RecordItem }) => {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/detail/[id]', params: { id: String(item.id) } })}
      className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-md">
      <View className="aspect-square w-full bg-gray-100">
        {item.coverImageUrl ? (
          <Image
            source={{ uri: getHighQualityCoverUrl(item.coverImageUrl) }}
            contentFit="cover"
            className="h-full w-full"
          />
        ) : null}
        <View className="absolute left-3 right-3 top-3 flex-row items-center justify-between">
          {item.label ? (
            <Text className="rounded-full bg-info px-2 py-0.5 text-[10px] font-semibold text-white">
              {item.label}
            </Text>
          ) : (
            <View />
          )}
          <Text className="rounded-full bg-black px-2 py-0.5 text-[10px] font-semibold text-white">
            {item.format}
          </Text>
        </View>
      </View>
      {/* 제목이 날짜·가격에 밀려 잘리지 않게 한 줄을 통째로 준다 */}
      <View className="px-4 pb-4 pt-3">
        <Text numberOfLines={1} className="text-base font-semibold text-gray-900">
          {item.title}
        </Text>
        <View className="mt-1 flex-row items-baseline justify-between gap-2">
          <Text numberOfLines={1} className="min-w-0 flex-1 text-sm text-gray-500">
            {item.subtitle}
          </Text>
          <Text className="text-xs text-gray-400">{item.date}</Text>
        </View>
      </View>
    </Pressable>
  );
};

export default Record;
