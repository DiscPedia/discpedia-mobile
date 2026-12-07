import { Pressable, Text, View } from 'react-native';

import type { NotificationItem } from '@/apis/notification/notification';
import { formatTimeAgo, getNotificationMeta } from '@/components/notification/notificationMeta';
import { Image } from '@/components/ui/image';
import { getHighQualityCoverUrl } from '@/util/imageUtil';
import { ClockIcon, MusicNoteIcon } from '@/components/common/icons';
import { colors } from '@/constants/colors';

type ItemProps = {
  item: NotificationItem;
  onPress: (item: NotificationItem) => void;
};

const Thumbnail = ({ item }: { item: NotificationItem }) => {
  const meta = getNotificationMeta(item.type);
  if (item.imageUrl) {
    return (
      <Image
        source={{ uri: getHighQualityCoverUrl(item.imageUrl) }}
        contentFit="cover"
        className="h-12 w-12 rounded-lg bg-gray-100"
      />
    );
  }
  return (
    <View className={`h-12 w-12 items-center justify-center rounded-full ${meta.iconBg}`}>
      <Text className={`text-base font-bold ${meta.badgeText}`}>{meta.icon}</Text>
    </View>
  );
};

/** 홈 맨 위 배너: 아직 안 읽은 가장 최근 신보·예약판매 소식 */
export const ArtistNewsBanner = ({ item, onPress }: ItemProps) => (
  <Pressable
    accessibilityRole="button"
    onPress={() => onPress(item)}
    className="flex-row items-center gap-3 rounded-2xl border border-orange-100 bg-white px-4 py-3 shadow-sm">
    <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-soft">
      {item.type === 'PREORDER_REMINDER' ? (
        <ClockIcon color={colors.brandInk} />
      ) : (
        <MusicNoteIcon color={colors.brandInk} />
      )}
    </View>
    <View className="flex-1">
      <Text numberOfLines={1} className="text-sm font-semibold text-gray-700">
        {item.title}
      </Text>
      <Text numberOfLines={1} className="text-sm text-gray-500">
        {item.body}
      </Text>
    </View>
  </Pressable>
);

type SectionProps = {
  items: NotificationItem[];
  isPending: boolean;
  isError: boolean;
  onPress: (item: NotificationItem) => void;
};

/** 홈 '관심 아티스트 소식' 목록 (알림 API의 신보·예약판매 알림) */
export const ArtistNewsSection = ({ items, isPending, isError, onPress }: SectionProps) => {
  const emptyMessage = isPending
    ? '소식을 불러오는 중...'
    : isError
      ? '관심 아티스트 소식을 불러오지 못했습니다.'
      : '아직 소식이 없어요. 관심 아티스트의 신보·예약판매 소식이 생기면 알려드릴게요.';

  return (
    <View className="gap-3">
      <Text className="text-lg font-semibold text-gray-900">관심 아티스트 소식</Text>
      {items.length === 0 ? (
        <View className="rounded-2xl bg-white p-4">
          <Text className={`text-sm ${isError ? 'text-red-600' : 'text-gray-500'}`}>
            {emptyMessage}
          </Text>
        </View>
      ) : (
        items.map((item) => {
          const meta = getNotificationMeta(item.type);
          return (
            <Pressable
              key={item.notificationId}
              accessibilityRole="button"
              onPress={() => onPress(item)}
              className="flex-row items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <Thumbnail item={item} />
              <View className="flex-1">
                <Text numberOfLines={1} className="text-sm font-semibold text-gray-900">
                  {item.title}
                </Text>
                <Text numberOfLines={2} className="mt-1 text-xs text-gray-500">
                  {item.body}
                </Text>
                <View className="mt-2 flex-row flex-wrap items-center gap-1">
                  <Text
                    className={`overflow-hidden rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badge} ${meta.badgeText}`}>
                    {meta.label}
                  </Text>
                  <Text className="text-[10px] text-gray-400">{formatTimeAgo(item.createdAt)}</Text>
                </View>
              </View>
            </Pressable>
          );
        })
      )}
    </View>
  );
};
