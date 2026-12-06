import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { SlideInUp, SlideOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePushBannerStore } from '@/stores/push-banner';

const VISIBLE_MS = 4000;

/**
 * 앱을 보고 있을 때 온 푸시를 화면 위에 잠깐 띄운다 (시스템 알림 대신).
 * 탭하면 음반 상세나 알림 목록으로 가고, 4초 뒤에 저절로 사라진다.
 */
const PushBanner = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const current = usePushBannerStore((s) => s.current);
  const hide = usePushBannerStore((s) => s.hide);

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(hide, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [current, hide]);

  if (!current) return null;

  const open = () => {
    hide();
    if (current.albumId !== null) {
      router.push({ pathname: '/detail/[id]', params: { id: String(current.albumId) } });
    } else {
      router.push('/notifications');
    }
  };

  return (
    <Animated.View
      key={current.key}
      entering={SlideInUp.duration(250)}
      exiting={SlideOutUp.duration(200)}
      pointerEvents="box-none"
      style={{ position: 'absolute', top: insets.top + 8, left: 12, right: 12, zIndex: 50 }}>
      <Pressable
        accessibilityRole="button"
        onPress={open}
        className="flex-row items-center gap-3 rounded-2xl border border-black/5 bg-white px-4 py-3 shadow-lg">
        <View className="h-9 w-9 items-center justify-center rounded-full bg-[#FDEDE3]">
          <Text className="text-base font-bold text-[#ED732E]">♪</Text>
        </View>
        <View className="flex-1">
          <Text numberOfLines={1} className="text-[14px] font-bold text-gray-900">
            {current.title}
          </Text>
          {current.body ? (
            <Text numberOfLines={2} className="mt-0.5 text-[13px] text-gray-600">
              {current.body}
            </Text>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
};

export default PushBanner;
