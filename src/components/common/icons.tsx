import type { ReactNode } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/constants/colors';

/**
 * 화면에서 쓰는 선 아이콘 (웹 components/common/icons.tsx와 같은 모양).
 * 글자(♡ ↗ × 등)를 아이콘처럼 쓰면 기기 글꼴마다 모양이 달라져서 같은 굵기(2px, 둥근 끝)의 SVG로 통일한다.
 */
type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

const LineIcon = ({
  size = 20,
  color = colors.ink,
  strokeWidth = 2,
  children,
}: IconProps & { children: ReactNode }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round">
    {children}
  </Svg>
);

const HEART =
  'M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z';
const STAR = 'm12 2.8 2.8 5.9 6.4.9-4.7 4.5 1.2 6.4-5.7-3.1-5.7 3.1 1.2-6.4-4.7-4.5 6.4-.9L12 2.8Z';

export const HeartIcon = ({
  filled = false,
  size = 20,
  color = colors.ink,
  strokeWidth = 2,
}: IconProps & { filled?: boolean }) => (
  <Svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? color : 'none'}
    stroke={color}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round">
    <Path d={HEART} />
  </Svg>
);

/** 채워진 별. 별점 표시에 쓴다. */
export const StarIcon = ({ size = 16, color = colors.star }: Omit<IconProps, 'strokeWidth'>) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d={STAR} />
  </Svg>
);

export const ExternalLinkIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="M7 17 17 7M9 7h8v8" />
  </LineIcon>
);
export const CloseIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="M6 6l12 12M18 6 6 18" />
  </LineIcon>
);
export const ArrowRightIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="M5 12h14M13 6l6 6-6 6" />
  </LineIcon>
);
export const ArrowUpIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="M12 19V5M6 11l6-6 6 6" />
  </LineIcon>
);
export const ChevronRightIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="m9 6 6 6-6 6" />
  </LineIcon>
);
export const CheckIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="m5 12.5 4.5 4.5L19 7.5" />
  </LineIcon>
);
export const TrendUpIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="m3 17 6-6 4 4 8-8M15 7h6v6" />
  </LineIcon>
);
export const TrendDownIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="m3 7 6 6 4-4 8 8M15 17h6v-6" />
  </LineIcon>
);
export const PieIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M12 3v9h9" />
  </LineIcon>
);
export const MusicNoteIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="M9 18V5l11-2v13" />
    <Circle cx={6} cy={18} r={3} />
    <Circle cx={17} cy={16} r={3} />
  </LineIcon>
);
export const ClockIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M12 7v5l3 2" />
  </LineIcon>
);
export const SearchIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Circle cx={11} cy={11} r={7} />
    <Path d="m20 20-4-4" />
  </LineIcon>
);
export const DiscIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Circle cx={12} cy={12} r={9} />
    <Circle cx={12} cy={12} r={2.5} />
  </LineIcon>
);
export const PencilIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" />
  </LineIcon>
);
export const BellIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6ZM10 19a2 2 0 0 0 4 0" />
  </LineIcon>
);
export const ChatIcon = (props: IconProps) => (
  <LineIcon {...props}>
    <Path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z" />
  </LineIcon>
);
