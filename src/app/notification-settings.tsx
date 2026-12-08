import { Alert, Linking, ScrollView, Text, View } from 'react-native';

import type { NotificationToggleKey } from '@/apis/notification/notification';
import PageHeader from '@/components/common/PageHeader';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';
import PushTokenDebug, { showPushTokenDebug } from '@/components/notification/PushTokenDebug';
import SettingToggleRow from '@/components/notification/SettingToggleRow';
import SettingToggleRowSkeleton from '@/components/notification/SettingToggleRowSkeleton';
import { useNotificationSettings, useUpdateNotificationSettings } from '@/hooks/notifications';
import { ensurePushPermission } from '@/lib/push';

/** key가 null이면 백엔드에 아직 없는 설정이다. 피그마 구성을 지키되 '준비 중'으로 꺼 둔다. */
type Row = { key: NotificationToggleKey | null; title: string; description?: string };

/** 피그마 N2 섹션 구성 */
const SECTIONS: { title: string; rows: Row[] }[] = [
  {
    title: '발매',
    rows: [
      {
        key: 'artistNewReleaseEnabled',
        title: '관심 아티스트 신보',
        description: '관심 아티스트의 음반이 알라딘에 등록되면',
      },
      {
        key: 'preorderReminderEnabled',
        title: '예약판매 시작 알림',
        description: '시작 하루 전 · 당일 오전에 알려드려요',
      },
    ],
  },
  {
    title: '시세 · 위시리스트',
    rows: [
      {
        key: 'priceAlertEnabled',
        title: '목표가 도달',
        description: '음반별로 설정한 가격 이하로 떨어지면',
      },
      {
        key: null,
        title: '위시리스트 새 매물',
        description: '위시리스트 음반의 중고 매물이 올라오면',
      },
    ],
  },
  {
    title: '활동 · 추천',
    rows: [
      {
        key: 'reviewLikeEnabled',
        title: '리뷰 좋아요',
        description: '내 리뷰에 다른 사람이 좋아요를 누르면',
      },
      {
        key: null,
        title: '주간 AI 추천',
        description: '매주 월요일 오전 10시',
      },
    ],
  },
  {
    title: '방해 금지',
    rows: [
      {
        key: null,
        title: '야간 방해 금지',
        description: '22:00 ~ 08:00 알림을 모아서 아침에 보내요',
      },
    ],
  },
];

/** 알림 설정 (피그마 N2). 토글은 바로 저장된다. */
export default function NotificationSettingsScreen() {
  const settings = useNotificationSettings();
  const update = useUpdateNotificationSettings();

  const save = (key: NotificationToggleKey, value: boolean) =>
    update.mutate(
      { [key]: value },
      { onError: () => Alert.alert('실패', '알림 설정을 저장하지 못했습니다.') },
    );

  const change = (key: NotificationToggleKey, value: boolean) => {
    if (key !== 'pushEnabled' || !value) return save(key, value);

    // 푸시를 켜려면 기기 알림 권한이 있어야 한다. 온보딩에서 '나중에'를 고른 사람도 여기서 켠다.
    void ensurePushPermission()
      .then((granted) => {
        if (granted) return save(key, value);
        Alert.alert('알림 권한이 꺼져 있어요', '기기 설정에서 DiscPedia 알림을 허용해 주세요.', [
          { text: '취소', style: 'cancel' },
          { text: '설정 열기', onPress: () => void Linking.openSettings() },
        ]);
      })
      .catch(() => Alert.alert('실패', '알림을 켜지 못했습니다. 잠시 후 다시 시도해 주세요.'));
  };

  if (!settings.data) {
    return (
      <View className="flex-1 bg-page">
        <PageHeader title="알림 설정" />
        {settings.isError ? (
          <Text className="px-4 pt-3 text-sm text-gray-500">알림 설정을 불러오지 못했습니다.</Text>
        ) : (
          // 실제 화면과 같은 묶음 구성 (푸시 한 줄 + 섹션별 줄 수)
          <SkeletonGroup className="gap-2 px-4 pt-2">
            <View className="overflow-hidden rounded-2xl bg-white">
              <SettingToggleRowSkeleton />
            </View>
            {SECTIONS.map((section) => (
              <View key={section.title} className="gap-2">
                <Skeleton className="mb-0.5 mt-3.5 h-4 w-16" />
                <View className="overflow-hidden rounded-2xl bg-white">
                  {section.rows.map((row, i) => (
                    <View key={row.title} className={i > 0 ? 'border-t border-gray-100' : ''}>
                      <SettingToggleRowSkeleton />
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </SkeletonGroup>
        )}
        {/* 설정을 못 불러와도 푸시 테스트는 할 수 있게 둔다 */}
        {showPushTokenDebug ? (
          <View className="px-4">
            <PushTokenDebug />
          </View>
        ) : null}
      </View>
    );
  }

  const data = settings.data;

  return (
    <View className="flex-1 bg-page">
      <PageHeader title="알림 설정" />
      <ScrollView contentContainerClassName="gap-2 px-4 pb-10 pt-2">
        <View className="overflow-hidden rounded-2xl bg-white">
          <SettingToggleRow
            title="푸시 알림 받기"
            description="꺼두면 모든 알림이 앱 안에서만 쌓여요"
            value={data.pushEnabled}
            onChange={(v) => change('pushEnabled', v)}
          />
        </View>

        {SECTIONS.map((section) => (
          <View key={section.title} className="gap-2">
            <Text className="mt-3 text-sm font-semibold text-gray-500">{section.title}</Text>
            <View className="overflow-hidden rounded-2xl bg-white">
              {section.rows.map((row, i) => (
                <View key={row.title} className={i > 0 ? 'border-t border-gray-100' : ''}>
                  {row.key === null ? (
                    <SettingToggleRow
                      title={row.title}
                      description={row.description ? `${row.description} · 준비 중` : '준비 중'}
                      value={false}
                      disabled
                      onChange={() => {}}
                    />
                  ) : (
                    <SettingToggleRow
                      title={row.title}
                      description={row.description}
                      value={data[row.key]}
                      disabled={!data.pushEnabled}
                      onChange={(v) => change(row.key as NotificationToggleKey, v)}
                    />
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}

        {showPushTokenDebug ? <PushTokenDebug /> : null}
      </ScrollView>
    </View>
  );
}
