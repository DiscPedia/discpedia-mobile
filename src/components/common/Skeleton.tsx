import { type ReactNode, useEffect, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';

/** 1 → 0.5 → 1 한 번에 걸리는 시간의 절반 */
const HALF_PULSE_MS = 600;

// 화면의 모든 스켈레톤이 같은 박자로 깜빡이도록 값 하나를 같이 쓴다.
const pulse = new Animated.Value(1);
let mounted = 0;
let loop: Animated.CompositeAnimation | null = null;

const startPulse = () => {
  mounted += 1;
  if (mounted === 1) {
    const step = (toValue: number) =>
      Animated.timing(pulse, {
        toValue,
        duration: HALF_PULSE_MS,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: Platform.OS !== 'web',
      });
    loop = Animated.loop(Animated.sequence([step(0.5), step(1)]));
    loop.start();
  }

  return () => {
    mounted -= 1;
    if (mounted === 0) {
      loop?.stop();
      loop = null;
      pulse.setValue(1);
    }
  };
};

// OS의 '동작 줄이기' 설정. 값을 알기 전(null)에는 움직이지 않는다.
let reduceMotion: boolean | null = null;
let watching = false;
const listeners = new Set<() => void>();

const setReduceMotion = (value: boolean) => {
  if (reduceMotion === value) return;
  reduceMotion = value;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (!watching) {
    watching = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => setReduceMotion(false));
    AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
  }
  return () => {
    listeners.delete(listener);
  };
};

const getReduceMotion = () => reduceMotion;

const hasClass = (className: string, prefix: string) =>
  className.split(/\s+/).some((name) => name === prefix || name.startsWith(`${prefix}-`));

type Props = {
  /** 크기·여백·모양. rounded-*, bg-*를 주면 기본값(rounded-md, bg-gray-200) 대신 쓴다. */
  className?: string;
};

/**
 * 불러올 내용의 자리를 미리 잡아 두는 회색 블록 (웹 Skeleton 대응).
 * 실제 내용과 같은 크기·위치로 놓아서 데이터가 와도 화면이 밀리지 않게 한다.
 * 스크린 리더는 건너뛴다 — 불러오는 중이라는 안내는 감싸는 SkeletonGroup이 한 번만 한다.
 */
const Skeleton = ({ className = '' }: Props) => {
  const still = useSyncExternalStore(subscribe, getReduceMotion, getReduceMotion) !== false;

  useEffect(() => (still ? undefined : startPulse()), [still]);

  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no"
      className={`${hasClass(className, 'rounded') ? '' : 'rounded-md'} ${
        hasClass(className, 'bg') ? '' : 'bg-gray-200'
      } ${className}`}
      style={still ? undefined : { opacity: pulse }}
    />
  );
};

type GroupProps = {
  className?: string;
  children: ReactNode;
};

/** 스켈레톤 묶음을 감싼다. 스크린 리더에는 이 묶음이 "불러오는 중" 하나로 읽힌다. */
export const SkeletonGroup = ({ className, children }: GroupProps) => (
  <View
    accessible
    accessibilityRole="progressbar"
    accessibilityLabel="불러오는 중"
    accessibilityState={{ busy: true }}
    className={className}>
    {children}
  </View>
);

export default Skeleton;
