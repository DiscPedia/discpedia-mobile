import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import type { NewRelease, UsedAlbum } from '@/apis/aladin';
import { albumIdFromNotification, type NotificationItem } from '@/apis/notification/notification';
import AiRecommendationCard from '@/components/home/AiRecommendationCard';
import { ArtistNewsBanner, ArtistNewsSection } from '@/components/home/ArtistNews';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';
import { ARTIST_NEWS_TYPES } from '@/components/notification/notificationMeta';
import { Image } from '@/components/ui/image';
import { useNewReleases, useUsedAlbums } from '@/hooks/albums';
import { useNotifications, useReadNotification } from '@/hooks/notifications';
import { getHighQualityCoverUrl } from '@/util/imageUtil';

const formatDate = (value: string) => value.replaceAll('-', '.');
const formatWon = (value: number) => `${value.toLocaleString('ko-KR')}원`;

const CoverImage = ({ uri, className }: { uri?: string; className: string }) => (
  <View className={`overflow-hidden bg-gray-100 ${className}`}>
    {uri ? (
      <Image
        source={{ uri: getHighQualityCoverUrl(uri) }}
        contentFit="cover"
        className="h-full w-full"
      />
    ) : null}
  </View>
);

const SectionMessage = ({ text }: { text: string }) => (
  <View className="rounded-2xl border border-gray-100 bg-white p-4">
    <Text className="text-sm text-gray-500">{text}</Text>
  </View>
);

/**
 * 가로 카드 줄의 자리. 카드 틀은 NewReleaseCard·UsedAlbumCard와 같고,
 * 아래 글자 줄은 카드마다 달라서 children으로 받는다.
 */
const CardSkeletonRow = ({ width, children }: { width: string; children: React.ReactNode }) => (
  <SkeletonGroup className="flex-row gap-4 overflow-hidden pb-2">
    {Array.from({ length: 3 }, (_, index) => (
      <View key={index} className={`${width} rounded-2xl border border-gray-100 bg-white p-3`}>
        <View className="flex-row items-center justify-between">
          <Skeleton className="h-4 w-10 rounded-full" />
          <Skeleton className="h-4 w-8 rounded-full" />
        </View>
        <Skeleton className="mt-3 aspect-square w-full rounded-xl" />
        <View className="mt-3">
          <Skeleton className="my-[3px] h-3.5 w-4/5" />
          <Skeleton className="my-0.5 h-3 w-1/2" />
          {children}
        </View>
      </View>
    ))}
  </SkeletonGroup>
);

const NewReleaseCard = ({ item, onPress }: { item: NewRelease; onPress: () => void }) => (
  <Pressable
    onPress={onPress}
    className="w-[150px] rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
    <View className="flex-row items-center justify-between gap-2">
      <Text className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-info">
        NEW
      </Text>
      <Text className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
        {item.mediaType}
      </Text>
    </View>
    <CoverImage uri={item.coverImageUrl} className="mt-3 aspect-square w-full rounded-xl" />
    <View className="mt-3">
      <Text numberOfLines={1} className="text-sm font-semibold text-gray-900">
        {item.title}
      </Text>
      <Text numberOfLines={1} className="text-xs text-gray-500">
        {item.artistName}
      </Text>
      <Text className="mt-1 text-[10px] text-gray-400">{formatDate(item.releaseDate)}</Text>
      <Text className="mt-1 text-sm font-semibold text-info">{formatWon(item.priceSales)}</Text>
    </View>
  </Pressable>
);

const UsedAlbumCard = ({ item, onPress }: { item: UsedAlbum; onPress: () => void }) => (
  <Pressable
    onPress={onPress}
    className="w-[180px] rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
    <View className="flex-row items-center justify-between gap-2">
      <Text className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-info">
        중고
      </Text>
      <Text className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
        {item.mediaType}
      </Text>
    </View>
    <CoverImage uri={item.coverImageUrl} className="mt-3 aspect-square w-full rounded-xl" />
    <View className="mt-3">
      <Text numberOfLines={1} className="text-sm font-semibold text-gray-900">
        {item.title}
      </Text>
      <Text numberOfLines={1} className="text-xs text-gray-500">
        {item.artistName}
      </Text>
      <Text className="mt-2 text-base font-semibold text-info">{formatWon(item.usedPrice)}</Text>
    </View>
  </Pressable>
);

const SectionHeader = ({
  children,
  actionLabel,
  onAction,
}: {
  children: React.ReactNode;
  actionLabel: string;
  onAction: () => void;
}) => (
  <View className="flex-row items-center justify-between">
    <View className="flex-row items-center gap-2">{children}</View>
    <Pressable onPress={onAction}>
      <Text className="text-sm text-gray-400">{actionLabel}</Text>
    </Pressable>
  </View>
);

/** 홈 '관심 아티스트 소식'에 보여줄 개수 */
const ARTIST_NEWS_LIMIT = 3;

export default function HomeScreen() {
  const router = useRouter();
  const newReleases = useNewReleases({ page: 0, size: 20 });
  const usedAlbums = useUsedAlbums({ page: 0, size: 20 });

  const notifications = useNotifications();
  const readNotification = useReadNotification();

  const openDetail = (aladinItemId: number) =>
    router.push({ pathname: '/detail/[id]', params: { id: String(aladinItemId) } });

  // 관심 아티스트 소식 = 알림 중 신보·예약판매. 배너는 그중 안 읽은 가장 최근 것.
  const artistNews = (notifications.data?.items ?? []).filter((item) =>
    ARTIST_NEWS_TYPES.includes(item.type),
  );
  const bannerItem = artistNews.find((item) => !item.read);

  const openNews = (item: NotificationItem) => {
    if (!item.read) readNotification.mutate(item.notificationId);
    const albumId = albumIdFromNotification(item);
    if (albumId !== null) openDetail(albumId);
    else router.push('/notifications');
  };

  return (
    <ScrollView
      className="flex-1 bg-page"
      contentContainerClassName="gap-6 px-4 pb-8 pt-4"
      showsVerticalScrollIndicator={false}>
      {bannerItem ? <ArtistNewsBanner item={bannerItem} onPress={openNews} /> : null}

      <AiRecommendationCard
        onAlbumPress={openDetail}
        onOpen={(initialMessage) =>
          router.push({ pathname: '/ai-chat', params: initialMessage ? { initialMessage } : {} })
        }
      />

      <View className="gap-3">
        <SectionHeader actionLabel="전체보기" onAction={() => router.push('/new-releases')}>
          <Text className="rounded-full bg-info px-2 py-0.5 text-[10px] font-semibold text-white">
            NEW
          </Text>
          <Text className="text-lg font-semibold text-gray-900">새로 나온 음반</Text>
        </SectionHeader>

        {newReleases.isPending ? (
          <CardSkeletonRow width="w-[150px]">
            <Skeleton className="mb-px mt-1.5 h-2.5 w-14" />
            <Skeleton className="mb-[3px] mt-[7px] h-3.5 w-16" />
          </CardSkeletonRow>
        ) : null}
        {newReleases.isError ? <SectionMessage text="새 음반 목록을 불러오지 못했습니다." /> : null}
        {newReleases.data?.items.length === 0 ? (
          <SectionMessage text="새로 나온 음반이 없습니다." />
        ) : null}
        {newReleases.data && newReleases.data.items.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-4 pb-2">
            {newReleases.data.items.map((item) => (
              <NewReleaseCard
                key={item.newReleaseId}
                item={item}
                onPress={() => openDetail(item.aladinItemId)}
              />
            ))}
          </ScrollView>
        ) : null}
      </View>

      <View className="gap-3">
        <SectionHeader actionLabel="더보기" onAction={() => router.push('/used-albums')}>
          <Text className="text-base">💿</Text>
          <Text className="text-lg font-semibold text-gray-900">중고 거래 음반</Text>
        </SectionHeader>

        {usedAlbums.isPending ? (
          <CardSkeletonRow width="w-[180px]">
            <Skeleton className="mb-1 mt-3 h-4 w-20" />
          </CardSkeletonRow>
        ) : null}
        {usedAlbums.isError ? (
          <SectionMessage text="중고 음반 목록을 불러오지 못했습니다." />
        ) : null}
        {usedAlbums.data?.items.length === 0 ? (
          <SectionMessage text="중고 거래 음반이 없습니다." />
        ) : null}
        {usedAlbums.data && usedAlbums.data.items.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-4 pb-2">
            {usedAlbums.data.items.map((item) => (
              <UsedAlbumCard
                key={item.aladinItemId}
                item={item}
                onPress={() => openDetail(item.aladinItemId)}
              />
            ))}
          </ScrollView>
        ) : null}
      </View>

      <ArtistNewsSection
        items={artistNews.slice(0, ARTIST_NEWS_LIMIT)}
        isPending={notifications.isPending}
        isError={notifications.isError}
        onPress={openNews}
      />
    </ScrollView>
  );
}
