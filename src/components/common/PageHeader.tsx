import type { Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGoBack } from '@/lib/navigation';

import BackButton from './BackButton';
import Spinner from './Spinner';

type Props = {
  title: string;
  /** 뒤로 가기 동작. 없으면 이전 화면(없으면 fallback)으로 간다. */
  onBack?: () => void;
  /** 이전 화면 없이 바로 들어왔을 때 갈 곳 (기본 홈) */
  fallback?: Href;
  /** 오른쪽 동작 (HeaderAction 등) */
  right?: ReactNode;
  /** 제목 줄 아래에 붙는 내용 (필터 칩 등) */
  children?: ReactNode;
};

/**
 * 탭 밖 화면의 상단바 (웹 PageHeader 대응). 뒤로 가기 · 가운데 제목 · 오른쪽 동작으로
 * 모든 화면이 같은 모양을 쓴다. 좌우 칸 너비가 같아 오른쪽 동작이 길어도 제목이 가운데에 머문다.
 */
const PageHeader = ({ title, onBack, fallback, right, children }: Props) => {
  const insets = useSafeAreaInsets();
  const goBack = useGoBack(fallback);

  return (
    <View className="border-b border-gray-100 bg-white" style={{ paddingTop: insets.top }}>
      <View className="h-14 flex-row items-center gap-2 px-4">
        <View className="flex-1 items-start">
          <BackButton onPress={onBack ?? goBack} />
        </View>
        <Text
          numberOfLines={1}
          accessibilityRole="header"
          className="shrink text-center text-base font-semibold text-gray-900">
          {title}
        </Text>
        <View className="flex-1 flex-row items-center justify-end gap-3">{right}</View>
      </View>
      {children}
    </View>
  );
};

type ActionProps = {
  children: string;
  onPress: () => void;
  disabled?: boolean;
  /** primary: 이 화면의 주요 동작(등록, 새 대화). 기본은 보조 동작. */
  tone?: 'primary' | 'muted';
  /** 누른 동작을 처리하는 중. 글자는 그대로 두고 앞에 스피너를 보이며, 다시 누를 수 없다. */
  loading?: boolean;
};

/** 상단바 오른쪽의 글자 버튼 */
export const HeaderAction = ({
  children,
  onPress,
  disabled = false,
  tone = 'muted',
  loading = false,
}: ActionProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ disabled: disabled || loading, busy: loading }}
    disabled={disabled || loading}
    hitSlop={10}
    onPress={onPress}
    className="flex-row items-center gap-1.5">
    {loading ? <Spinner /> : null}
    <Text
      className={`text-sm font-semibold ${
        loading
          ? 'text-gray-500'
          : disabled
            ? 'text-gray-300'
            : tone === 'primary'
              ? 'text-brand'
              : 'text-gray-600'
      }`}>
      {children}
    </Text>
  </Pressable>
);

export default PageHeader;
