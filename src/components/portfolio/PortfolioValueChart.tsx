import { Text, View } from 'react-native';
import Svg, { Circle, G, Line, Polyline, Text as SvgText } from 'react-native-svg';

import type { PortfolioValuePoint } from '@/apis/portfolio/portfolio';

import { formatCompactWon, formatMonth } from './format';
import { TrendUpIcon } from '@/components/common/icons';
import { colors } from '@/constants/colors';

type Props = {
  values: PortfolioValuePoint[];
};

const SectionTitle = () => (
  <View className="flex-row items-center gap-1.5">
    <TrendUpIcon size={18} color={colors.muted} />
    <Text className="text-lg font-extrabold text-[#1F2937]">가치 추이</Text>
  </View>
);

/** 월별 가치 꺾은선 그래프 (웹 PortfolioValueChart 대응) */
const PortfolioValueChart = ({ values }: Props) => {
  if (values.length === 0) {
    return (
      <View>
        <SectionTitle />
        <View className="mt-3 min-h-48 items-center justify-center rounded-[20px] border border-[#E8E9ED] bg-white px-6">
          <Text className="text-center text-sm leading-6 text-[#98A1B0]">
            아직 저장된 월별 가치 기록이 없어요.
          </Text>
        </View>
      </View>
    );
  }

  const width = 310;
  const height = 218;
  const plot = { left: 49, right: 286, top: 22, bottom: 178 };
  const maxValue = Math.max(...values.map((item) => item.totalValue), 1);
  const axisMax = Math.ceil(maxValue / 100_000) * 100_000 + 100_000;
  const axisSteps = [axisMax, axisMax * 0.75, axisMax * 0.5, axisMax * 0.25, 0];
  const graphWidth = plot.right - plot.left;
  const graphHeight = plot.bottom - plot.top;
  const points = values.map((item, index) => ({
    ...item,
    x:
      values.length === 1
        ? (plot.left + plot.right) / 2
        : plot.left + (graphWidth * index) / (values.length - 1),
    y: plot.bottom - (item.totalValue / axisMax) * graphHeight,
  }));

  return (
    <View>
      <SectionTitle />
      <View className="mt-3 overflow-hidden rounded-[20px] border border-[#E8E9ED] bg-white px-1.5 py-2">
        <Svg
          width="100%"
          height={undefined}
          viewBox={`0 0 ${width} ${height}`}
          style={{ aspectRatio: width / height }}
          accessibilityLabel="월별 포트폴리오 가치 추이">
          {axisSteps.map((tick) => {
            const y = plot.bottom - (tick / axisMax) * graphHeight;
            return (
              <G key={tick}>
                <Line
                  x1={plot.left}
                  x2={plot.right}
                  y1={y}
                  y2={y}
                  stroke="#EDF0F3"
                  strokeWidth={1}
                />
                <SvgText x={2} y={y + 4} fill="#98A1B0" fontSize={11}>
                  {formatCompactWon(tick)}
                </SvgText>
              </G>
            );
          })}
          {points.length > 1 ? (
            <Polyline
              fill="none"
              points={points.map((point) => `${point.x},${point.y}`).join(' ')}
              stroke="#ED732E"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
          {points.map((point) => (
            <G key={point.month}>
              <Circle
                cx={point.x}
                cy={point.y}
                r={4}
                fill="white"
                stroke="#ED732E"
                strokeWidth={2.5}
              />
              <SvgText x={point.x} y={201} textAnchor="middle" fill="#98A1B0" fontSize={11}>
                {formatMonth(point.month)}
              </SvgText>
            </G>
          ))}
        </Svg>
      </View>
    </View>
  );
};

export default PortfolioValueChart;
