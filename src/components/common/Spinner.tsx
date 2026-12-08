import { ActivityIndicator } from 'react-native';

import { colors } from '@/constants/colors';

type Props = {
  size?: 'small' | 'large';
  /** 어두운 버튼 위에서는 colors.white를 넘긴다. */
  color?: string;
};

/**
 * 사용자가 누른 동작(저장·등록·삭제·다시 시도)을 기다릴 때 쓰는 스피너 (웹 Spinner 대응).
 * 버튼에서는 글자를 바꾸지 않고 글자 앞에 놓는다. 내용을 불러올 때는 Skeleton을 쓴다.
 */
const Spinner = ({ size = 'small', color = colors.muted }: Props) => (
  <ActivityIndicator size={size} color={color} />
);

export default Spinner;
