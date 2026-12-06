import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AlarmIcon from '@/assets/icons/alarm.svg';
import SettingIcon from '@/assets/icons/setting.svg';
import { useUnreadNotificationCount } from '@/hooks/notifications';

/** 웹 BackgroundPage의 상단 Header 대응 — 탭 레이아웃의 공통 헤더로 쓴다. */
const Header = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const unread = useUnreadNotificationCount();
  const hasUnread = (unread.data ?? 0) > 0;

  return (
    <View className="w-full bg-white" style={{ paddingTop: insets.top }}>
      <View className="h-16 w-full flex-row items-center justify-between px-4">
        <Pressable onPress={() => router.navigate('/')}>
          <Text className="font-raleway text-[38px] tracking-tight">
            <Text className="text-[#FFD700]">Disc</Text>
            <Text className="text-[#111111]">Pedia</Text>
          </Text>
        </Pressable>
        <View className="flex-row items-center gap-1">
          <Pressable
            accessibilityLabel="AI에게 물어보기"
            onPress={() => router.push('/ai-chat')}
            className="h-10 items-center justify-center rounded-full bg-black px-3.5">
            <Text className="text-sm font-extrabold text-[#FFDC39]">AI</Text>
          </Pressable>
          <Pressable
            accessibilityLabel="알림"
            onPress={() => router.navigate('/notifications')}
            className="h-11 w-11 items-center justify-center rounded-full">
            <AlarmIcon width={40} height={40} />
            {hasUnread && (
              <View className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#ED732E]" />
            )}
          </Pressable>
          <Pressable
            accessibilityLabel="설정"
            onPress={() => router.navigate('/my-page')}
            className="h-11 w-11 items-center justify-center rounded-full">
            <SettingIcon width={40} height={40} />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default Header;
