import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { PortfolioGenre } from '@/apis/portfolio/portfolio';
import { PieIcon } from '@/components/common/icons';
import { colors } from '@/constants/colors';

type Props = {
  genres: PortfolioGenre[];
  albumCount: number;
};

const genreLabels: Record<string, string> = {
  INDIE_ROCK: '록',
  K_POP: 'K-POP',
  JAZZ: '재즈',
  CLASSIC: '클래식',
  POP: '팝',
  HIPHOP_RNB: '힙합/R&B',
  ELECTRONIC: '일렉트로닉',
  OST: 'OST',
  NEW_AGE: '뉴에이지',
  WORLD: '월드',
  ETC: '기타',
};

const chartColors = [
  '#3B82F6',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
  '#06B6D4',
  '#84CC16',
  '#F97316',
  '#64748B',
  '#14B8A6',
  '#A855F7',
];

const getGenreLabel = (genre: string) => genreLabels[genre] ?? genre.replaceAll('_', ' ');

const SectionTitle = () => (
  <View className="flex-row items-center gap-1.5">
    <PieIcon size={18} color={colors.muted} />
    <Text className="text-lg font-extrabold text-[#1F2937]">장르별 분포</Text>
  </View>
);

/** 장르별 보유 음반 도넛 차트 (웹 PortfolioGenreChart 대응) */
const PortfolioGenreChart = ({ genres, albumCount }: Props) => {
  if (genres.length === 0) {
    return (
      <View>
        <SectionTitle />
        <View className="mt-3 min-h-48 items-center justify-center rounded-[20px] border border-[#E8E9ED] bg-white px-6">
          <Text className="text-center text-sm leading-6 text-[#98A1B0]">
            분류된 장르 정보가 없어요.
          </Text>
        </View>
      </View>
    );
  }

  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const gap = 5;
  const segments = genres.map((genre, index) => {
    const progress = genres
      .slice(0, index)
      .reduce((total, item) => total + item.percentage / 100, 0);
    return {
      genre,
      color: chartColors[index % chartColors.length],
      length: (genre.percentage / 100) * circumference,
      offset: -progress * circumference,
    };
  });

  return (
    <View>
      <SectionTitle />
      <View className="mt-3 rounded-[20px] border border-[#E8E9ED] bg-white px-4 py-5">
        <View className="h-[150px] w-[150px] self-center">
          {/* 12시 방향에서 시작하도록 -90도 돌린다 */}
          <Svg
            width={150}
            height={150}
            viewBox="0 0 160 160"
            style={{ transform: [{ rotate: '-90deg' }] }}
            accessibilityLabel="장르별 보유 음반 분포">
            <Circle cx={80} cy={80} r={radius} fill="none" stroke="#F0F1F3" strokeWidth={18} />
            {segments.map(({ genre, color, length, offset }) => (
              <Circle
                key={genre.genre}
                cx={80}
                cy={80}
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth={18}
                strokeDasharray={`${Math.max(length - gap, 0)} ${circumference}`}
                strokeDashoffset={offset}
              />
            ))}
          </Svg>
          <View className="absolute inset-0 items-center justify-center">
            <Text className="text-2xl font-extrabold text-[#273244]">{albumCount}</Text>
            <Text className="mt-1 text-[10px] font-bold tracking-wide text-[#9AA3B2]">ALBUMS</Text>
          </View>
        </View>
        <View className="mt-4 flex-row flex-wrap justify-center gap-x-3 gap-y-2">
          {genres.map((genre, index) => (
            <View key={genre.genre} className="flex-row items-center gap-1.5">
              <View
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: chartColors[index % chartColors.length] }}
              />
              <Text className="text-xs font-semibold text-[#586174]">
                {getGenreLabel(genre.genre)} {genre.count}장 · {genre.percentage.toFixed(1)}%
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default PortfolioGenreChart;
