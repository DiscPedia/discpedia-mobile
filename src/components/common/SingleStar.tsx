import { View } from 'react-native';

import { colors } from '@/constants/colors';
import type { StarFill } from '@/util/starUtil';

import { StarIcon } from './icons';

type SingleStarProps = {
  fill: StarFill;
  /** 별 한 변의 크기(px) */
  size?: number;
};

// 반별은 웹과 같은 방식 — 회색 별 위에 노란 별을 반만 겹쳐 보여준다.
const SingleStar = ({ fill, size = 17 }: SingleStarProps) => {
  if (fill === 'full') return <StarIcon size={size} />;

  if (fill === 'half') {
    return (
      <View style={{ width: size, height: size }}>
        <StarIcon size={size} color={colors.faint} />
        <View className="absolute left-0 top-0 overflow-hidden" style={{ width: size / 2 }}>
          <StarIcon size={size} />
        </View>
      </View>
    );
  }

  return <StarIcon size={size} color={colors.faint} />;
};

export default SingleStar;
