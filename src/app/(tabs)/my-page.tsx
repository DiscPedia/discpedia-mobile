import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { deleteAccount, logout } from '@/apis/auth/auth';
import CollectionIcon from '@/assets/icons/collection.svg';
import DefaultProfileIcon from '@/assets/icons/defaultProfile.svg';
import LikeIcon from '@/assets/icons/like.svg';
import ReviewIcon from '@/assets/icons/review.svg';
import RightChevronIcon from '@/assets/icons/rightChev.svg';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';
import Spinner from '@/components/common/Spinner';
import { useMe } from '@/hooks/me';
import { useMyPageStats } from '@/hooks/mypage';
import { confirm } from '@/lib/confirm';

const MENU_ITEMS = [
  { title: '내 리뷰 모아보기', pathname: '/my-review' },
  { title: '관심 아티스트 관리', pathname: '/recommand' },
  { title: '포트폴리오 변동 내역', pathname: '/portfolio' },
  { title: '알림 설정', pathname: '/notification-settings' },
] as const;

/** 프로필 줄 + 통계 3칸. 실제 카드와 같은 틀에 글자 자리만 비워 둔다. */
const ProfileSkeleton = () => (
  <SkeletonGroup>
    <View className="mb-3 flex-row items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <Skeleton className="h-14 w-14 rounded-full" />
      <View className="min-w-0 flex-1">
        <Skeleton className="my-1 h-4 w-24" />
        <Skeleton className="my-[3px] h-3.5 w-40" />
        <Skeleton className="my-0.5 h-3 w-20" />
      </View>
      <Skeleton className="h-8 w-[68px] rounded-full" />
    </View>

    <View className="mb-3 flex-row gap-2">
      {Array.from({ length: 3 }, (_, index) => (
        <View
          key={index}
          className="flex-1 items-center rounded-2xl border border-gray-200 bg-white py-4 shadow-sm">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="mb-1 mt-3 h-5 w-8" />
          <Skeleton className="my-0.5 h-3 w-12" />
        </View>
      ))}
    </View>
  </SkeletonGroup>
);

export default function MyPageScreen() {
  const router = useRouter();
  const me = useMe();
  const stats = useMyPageStats();

  const displayName =
    me.data?.nickname?.trim() ||
    me.data?.userName?.trim() ||
    me.data?.username?.trim() ||
    me.data?.name?.trim() ||
    '사용자';

  // 토큰을 지우면 루트 레이아웃의 가드가 로그인 화면으로 보낸다.
  const handleLogout = async () => {
    const ok = await confirm('로그아웃 하시겠습니까?');
    if (!ok) return;
    await logout();
  };

  const [deleting, setDeleting] = useState(false);
  const handleDeleteAccount = async () => {
    const ok = await confirm(
      '회원 탈퇴하시겠습니까?',
      '리뷰, 컬렉션, 관심 아티스트, AI 대화 등 모든 데이터가 즉시 삭제되며 되돌릴 수 없습니다.',
    );
    if (!ok || deleting) return;
    try {
      setDeleting(true);
      await deleteAccount();
    } catch (error) {
      console.error('회원 탈퇴 실패', error);
      Alert.alert('회원 탈퇴 실패', '잠시 후 다시 시도해 주세요.');
      setDeleting(false);
    }
  };

  const statItems = [
    {
      key: 'collection',
      Icon: CollectionIcon,
      value: stats.data?.collectionCount ?? 0,
      label: '컬렉션',
      onPress: () => router.navigate('/collection'),
    },
    {
      key: 'wishlist',
      Icon: LikeIcon,
      value: stats.data?.wishlistCount ?? 0,
      label: '위시리스트',
      onPress: () => router.navigate({ pathname: '/collection', params: { tab: 'WISHLIST' } }),
    },
    {
      key: 'review',
      Icon: ReviewIcon,
      value: stats.data?.reviewCount ?? 0,
      label: '작성 리뷰',
      onPress: () => router.push('/my-review'),
    },
  ];

  if (me.isPending || stats.isPending) {
    return (
      <View className="flex-1 bg-page px-4 pt-2">
        <ProfileSkeleton />
      </View>
    );
  }

  if (me.isError || stats.isError) {
    return (
      <View className="flex-1 bg-page px-4 pt-2">
        <View className="rounded-2xl border border-red-200 bg-white p-4 shadow-sm">
          <Text className="text-sm text-red-600">마이페이지 정보를 불러오지 못했습니다.</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-page"
      contentContainerClassName="px-4 pb-10 pt-2"
      showsVerticalScrollIndicator={false}>
      <View className="mb-3 flex-row items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <DefaultProfileIcon width={56} height={56} />
        <View className="min-w-0 flex-1">
          <Text className="font-semibold text-gray-900">{displayName}</Text>
          <Text numberOfLines={1} className="text-sm text-gray-500">
            {me.data?.email ?? ''}
          </Text>
          {me.data?.provider ? (
            <Text className="text-xs text-gray-400">로그인: {me.data.provider}</Text>
          ) : null}
        </View>
        <Pressable onPress={handleLogout} className="rounded-full bg-gray-100 px-3 py-1.5">
          <Text className="text-sm text-gray-800">로그아웃</Text>
        </Pressable>
      </View>

      <View className="mb-3 flex-row gap-2">
        {statItems.map(({ key, Icon, value, label, onPress }) => (
          <Pressable
            key={key}
            onPress={onPress}
            className="flex-1 items-center rounded-2xl border border-gray-200 bg-white py-4 shadow-sm">
            <Icon width={32} height={32} />
            <Text className="mt-2 text-lg font-bold text-gray-900">{value}</Text>
            <Text className="text-xs text-gray-500">{label}</Text>
          </Pressable>
        ))}
      </View>

      <View className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {MENU_ITEMS.map((item) => (
          <Pressable
            key={item.title}
            onPress={() => router.push(item.pathname)}
            className="flex-row items-center justify-between border-b border-gray-100 px-4 py-4">
            <Text className="text-gray-900">{item.title}</Text>
            <RightChevronIcon width={16} height={16} opacity={0.4} />
          </Pressable>
        ))}
      </View>

      <Pressable
        onPress={handleDeleteAccount}
        disabled={deleting}
        accessibilityRole="button"
        accessibilityState={{ disabled: deleting, busy: deleting }}
        className="mt-6 h-8 flex-row items-center gap-1.5 self-center px-3"
        style={{ opacity: deleting ? 0.5 : 1 }}>
        {deleting ? <Spinner /> : null}
        <Text className="text-xs text-gray-400 underline">회원 탈퇴</Text>
      </Pressable>
    </ScrollView>
  );
}
