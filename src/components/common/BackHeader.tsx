import type { Href } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGoBack } from '@/lib/navigation';

import BackButton from './BackButton';

type Props = {
  title: string;
  /** 이전 화면 없이 바로 들어왔을 때 갈 곳 (기본 홈) */
  fallback?: Href;
};

/** 전체보기 목록(새로 나온 음반·중고 거래 음반)의 헤더. 그 밖의 화면은 PageHeader를 쓴다. */
const BackHeader = ({ title, fallback }: Props) => {
  const goBack = useGoBack(fallback);
  const insets = useSafeAreaInsets();

  return (
    <View className="bg-page" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center gap-3 px-4 py-3">
        <BackButton onPress={goBack} />
        <Text className="text-xl font-bold text-gray-900">{title}</Text>
      </View>
    </View>
  );
};

export default BackHeader;
