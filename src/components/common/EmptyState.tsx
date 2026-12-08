import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

type Props = {
  /** 동그라미 안에 들어갈 아이콘 */
  icon: ReactNode;
  title: string;
  description?: string;
  /** 다음에 할 일 버튼 */
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
};

/**
 * 보여 줄 내용이 없을 때의 안내 (웹 EmptyState 대응).
 * "없습니다"로 끝내지 않고 다음에 할 일을 버튼으로 알려 준다.
 */
const EmptyState = ({ icon, title, description, actionLabel, onAction, className = '' }: Props) => (
  <View
    className={`items-center rounded-[22px] border border-[#E8E9ED] bg-white px-6 py-10 ${className}`}>
    <View className="h-14 w-14 items-center justify-center rounded-full bg-brand-soft">{icon}</View>
    <Text className="mt-4 text-center text-base font-bold text-gray-900">{title}</Text>
    {description ? (
      <Text className="mt-2 max-w-[260px] text-center text-sm leading-6 text-gray-600">
        {description}
      </Text>
    ) : null}
    {actionLabel && onAction ? (
      <Pressable
        accessibilityRole="button"
        onPress={onAction}
        className="mt-5 rounded-full bg-brand px-5 py-2.5">
        <Text className="text-sm font-bold text-white">{actionLabel}</Text>
      </Pressable>
    ) : null}
  </View>
);

export default EmptyState;
