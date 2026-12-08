import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, Text, View } from 'react-native';

import {
  albumIdFromNotification,
  type NotificationItem,
  type NotificationType,
} from '@/apis/notification/notification';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';
import NotificationCard from '@/components/notification/NotificationCard';
import NotificationCardSkeleton from '@/components/notification/NotificationCardSkeleton';
import { getSectionTitle, NOTIFICATION_FILTERS } from '@/components/notification/notificationMeta';
import {
  useNotifications,
  useReadAllNotifications,
  useReadNotification,
} from '@/hooks/notifications';
import { useGoBack } from '@/lib/navigation';
import PageHeader, { HeaderAction } from '@/components/common/PageHeader';
import EmptyState from '@/components/common/EmptyState';
import { BellIcon } from '@/components/common/icons';
import { colors } from '@/constants/colors';

const SKELETON_COUNT = 4;

/** 알림 목록 (피그마 N1). 헤더 종 아이콘에서 들어온다. */
export default function NotificationsScreen() {
  const router = useRouter();
  const goBack = useGoBack();
  const [filter, setFilter] = useState<NotificationType | undefined>(undefined);

  const notifications = useNotifications(filter);
  const readOne = useReadNotification();
  const readAll = useReadAllNotifications();

  const sections = useMemo(() => {
    const groups = new Map<string, NotificationItem[]>();
    (notifications.data?.items ?? []).forEach((item) => {
      const title = getSectionTitle(item.createdAt);
      groups.set(title, [...(groups.get(title) ?? []), item]);
    });
    return [...groups.entries()].map(([title, data]) => ({ title, data }));
  }, [notifications.data]);

  const handlePress = (item: NotificationItem) => {
    if (!item.read) readOne.mutate(item.notificationId);
    const albumId = albumIdFromNotification(item);
    if (albumId !== null) {
      router.push({ pathname: '/detail/[id]', params: { id: String(albumId) } });
    }
  };

  return (
    <View className="flex-1 bg-page">
      <PageHeader
        title="알림"
        onBack={goBack}
        right={<HeaderAction onPress={() => readAll.mutate()}>모두 읽음</HeaderAction>}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 px-4 pb-3">
          {NOTIFICATION_FILTERS.map(({ label, type }) => {
            const active = filter === type;
            return (
              <Pressable
                key={label}
                onPress={() => setFilter(type)}
                className={`rounded-full px-4 py-1.5 ${active ? 'bg-brand' : 'bg-gray-100'}`}>
                <Text className={`text-sm ${active ? 'font-bold text-white' : 'text-gray-700'}`}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </PageHeader>

      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.notificationId)}
        contentContainerClassName="gap-3 px-4 pb-8 pt-2"
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        renderSectionHeader={({ section }) => (
          <Text className="mt-3 text-sm font-semibold text-gray-500">{section.title}</Text>
        )}
        renderItem={({ item }) => <NotificationCard item={item} onPress={handlePress} />}
        ListEmptyComponent={
          notifications.isPending ? (
            // 날짜 제목 한 줄 + 알림 카드
            <SkeletonGroup className="gap-3">
              <Skeleton className="mb-0.5 mt-3.5 h-4 w-10" />
              {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <NotificationCardSkeleton key={index} />
              ))}
            </SkeletonGroup>
          ) : notifications.isError ? (
            <View className="mt-3 rounded-2xl bg-white p-4">
              <Text className="text-sm text-red-600">알림을 불러오지 못했습니다.</Text>
            </View>
          ) : (
            <EmptyState
              className="mt-3"
              icon={<BellIcon size={24} color={colors.brandInk} />}
              title={filter ? '이 종류의 알림이 없어요' : '새 알림이 없어요'}
              description="관심 아티스트의 신보·예약판매 소식이 생기면 여기에 알려 드려요."
              actionLabel="관심 아티스트 관리"
              onAction={() => router.push('/recommand')}
            />
          )
        }
      />
    </View>
  );
}
