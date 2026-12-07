import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';

import { formatWon } from './format';
import { TrendDownIcon, TrendUpIcon } from '@/components/common/icons';

type Props = {
  totalValue: number;
  changeAmount: number | null;
  changeRate: number | null;
};

/** 총 자산 가치와 전월 대비 변화 (웹 PortfolioSummaryCard 대응) */
const PortfolioSummaryCard = ({ totalValue, changeAmount, changeRate }: Props) => {
  const isUp = changeAmount !== null && changeAmount > 0;
  const isDown = changeAmount !== null && changeAmount < 0;
  const badgeIsUp = changeRate !== null && changeRate > 0;
  const badgeIsDown = changeRate !== null && changeRate < 0;

  const changeText =
    changeAmount === null
      ? '—'
      : `${isUp ? '+' : isDown ? '-' : ''}${formatWon(changeAmount)} ${
          isUp ? '상승' : isDown ? '하락' : '변동 없음'
        }`;
  const rateText =
    changeRate === null
      ? '—'
      : `${badgeIsUp ? '+' : badgeIsDown ? '-' : ''}${Math.abs(changeRate).toFixed(1)}%`;

  return (
    <LinearGradient
      colors={['#FFFFFF', '#FFFFFF', '#FFF7EA']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 22, paddingHorizontal: 20, paddingVertical: 20 }}>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-sm font-medium text-[#6B7280]">총 자산 가치</Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            className="mt-1.5 text-[34px] font-extrabold tracking-tight text-[#172033]">
            {formatWon(totalValue)}
          </Text>
          <Text className="mt-2 text-xs font-medium text-[#98A1B0]">
            전월 대비 가치 변화 {changeText}
          </Text>
        </View>
        <View
          className={`mt-1 flex-row items-center gap-1 rounded-full px-2.5 py-1 ${
            badgeIsUp ? 'bg-[#EFFCF4]' : badgeIsDown ? 'bg-[#FFF1F2]' : 'bg-gray-100'
          }`}>
          {badgeIsUp ? <TrendUpIcon size={12} color="#16A34A" strokeWidth={2.5} /> : null}
          {badgeIsDown ? <TrendDownIcon size={12} color="#E11D48" strokeWidth={2.5} /> : null}
          <Text
            className={`text-xs font-bold ${
              badgeIsUp ? 'text-[#16A34A]' : badgeIsDown ? 'text-[#E11D48]' : 'text-gray-500'
            }`}>
            {rateText}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
};

export default PortfolioSummaryCard;
