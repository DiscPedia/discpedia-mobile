import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { BellIcon } from '@/components/common/icons';
import Spinner from '@/components/common/Spinner';
import { colors } from '@/constants/colors';
import { declinePushPrompt, syncPushRegistration } from '@/lib/push';

/**
 * 온보딩 2단계: 관심 아티스트를 고른 직후 알림을 받을지 묻는다.
 * 무엇을 알려 주는지 먼저 말하고, '알림 받기'를 눌렀을 때만 시스템 권한 창을 띄운다.
 */
const PushPermissionStep = ({ onDone }: { onDone: () => void }) => {
  const [asking, setAsking] = useState(false);

  const accept = async () => {
    if (asking) return;
    setAsking(true);
    try {
      // 처음이면 시스템 권한 창을 띄우고, 허용하면 수신 동의와 기기 등록까지 한다.
      await syncPushRegistration();
    } catch (error) {
      console.error('[push] 온보딩 권한 요청 실패', error);
    } finally {
      onDone();
    }
  };

  const decline = async () => {
    if (asking) return;
    await declinePushPrompt().catch(() => {});
    onDone();
  };

  return (
    <View className="flex-1 px-5 pb-6 pt-12">
      <View className="h-14 w-14 items-center justify-center rounded-full bg-brand-soft">
        <BellIcon size={26} color={colors.brandInk} />
      </View>
      <Text className="mt-5 text-[24px] font-extrabold leading-tight text-gray-900">
        신보 소식을{'\n'}알림으로 받을까요?
      </Text>
      <Text className="mt-3 text-sm leading-6 text-gray-600">
        방금 고른 아티스트가 새 음반을 내거나 예약판매를 시작하면 알려 드려요. 받을 알림 종류는 My
        화면의 알림 설정에서 언제든 바꿀 수 있어요.
      </Text>

      <View className="mt-auto gap-1">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: asking }}
          disabled={asking}
          onPress={accept}
          className="h-12 flex-row items-center justify-center gap-2 rounded-[12px] bg-[#050505]">
          {asking ? <Spinner color={colors.white} /> : null}
          <Text className="text-[15px] font-semibold text-white">알림 받기</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={asking}
          onPress={decline}
          className="h-12 items-center justify-center">
          <Text className="text-sm font-semibold text-gray-600">나중에 할게요</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default PushPermissionStep;
