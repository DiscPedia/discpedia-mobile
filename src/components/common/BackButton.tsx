import { Pressable } from 'react-native';

import BackArrowIcon from '@/assets/icons/backArrow.svg';

type Props = {
  onPress: () => void;
  label?: string;
  className?: string;
};

/** 모든 화면에서 같은 모양으로 쓰는 뒤로 가기 버튼 (웹 BackButton 대응). */
const BackButton = ({ onPress, label = '뒤로 가기', className = '' }: Props) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    onPress={onPress}
    hitSlop={6}
    className={`h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/5 bg-white shadow-sm active:bg-gray-50 ${className}`}>
    <BackArrowIcon width={20} height={20} />
  </Pressable>
);

export default BackButton;
