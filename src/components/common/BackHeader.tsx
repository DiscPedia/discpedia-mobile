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

/** 탭 밖 화면(전체보기·상세)의 뒤로가기 헤더. 목록과 달리 스크롤되지 않는다. */
const BackHeader = ({ title, fallback }: Props) => {
  const goBack = useGoBack(fallback);
  const insets = useSafeAreaInsets();

  return (
    <View className="bg-[#F5F5F5]" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center gap-3 px-4 py-3">
        <BackButton onPress={goBack} />
        <Text className="text-2xl font-bold text-gray-900">{title}</Text>
      </View>
    </View>
  );
};

export default BackHeader;
