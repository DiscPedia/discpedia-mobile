import * as Updates from 'expo-updates';
import { useState } from 'react';
import { Platform, Pressable, Share, Text, View } from 'react-native';

import { getPushToken } from '@/lib/push';

/**
 * 테스트 빌드(개발·preview 채널)에서만 보이는 FCM 토큰 확인 영역.
 * 토큰을 Firebase 콘솔의 '테스트 메시지 전송'에 넣으면 이 기기로만 푸시를 보낼 수 있다.
 */
export const showPushTokenDebug =
  Platform.OS !== 'web' && (__DEV__ || Updates.channel !== 'production');

const PushTokenDebug = () => {
  const [token, setToken] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const value = await getPushToken();
      setToken(value);
      if (!value)
        setMessage('알림 권한이 꺼져 있어 토큰이 없어요. 기기 설정에서 알림을 허용해 주세요.');
    } catch (error) {
      setToken(null);
      setMessage(
        `토큰을 가져오지 못했어요: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="gap-2">
      <Text className="mt-3 text-sm font-semibold text-gray-500">테스트용</Text>
      <View className="gap-3 rounded-2xl bg-white p-4">
        <View>
          <Text className="text-[15px] font-semibold text-gray-900">FCM 토큰</Text>
          <Text className="mt-0.5 text-xs text-gray-400">
            Firebase 콘솔의 테스트 메시지 전송에 넣으면 이 기기로만 보내요 (채널:{' '}
            {Updates.channel ?? '개발'})
          </Text>
        </View>

        {token ? (
          <Text
            selectable
            className="rounded-xl bg-gray-50 p-3 font-mono text-xs leading-5 text-gray-700">
            {token}
          </Text>
        ) : null}
        {message ? <Text className="text-xs text-red-600">{message}</Text> : null}

        <View className="flex-row gap-2">
          <Pressable
            onPress={() => void load()}
            disabled={loading}
            className={`h-10 flex-1 items-center justify-center rounded-xl bg-black ${loading ? 'opacity-50' : ''}`}>
            <Text className="text-sm font-semibold text-white">
              {loading ? '불러오는 중…' : token ? '다시 불러오기' : '토큰 확인'}
            </Text>
          </Pressable>
          {token ? (
            <Pressable
              onPress={() => void Share.share({ message: token })}
              className="h-10 flex-1 items-center justify-center rounded-xl bg-gray-100">
              <Text className="text-sm font-semibold text-gray-800">복사·공유</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
};

export default PushTokenDebug;
