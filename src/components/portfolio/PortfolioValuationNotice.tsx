import { Text, View } from 'react-native';

import { formatAsOfKst } from './format';

type Props = {
  asOf: string;
  fallbackCount: number;
};

/** 시세 평가 기준 안내 (웹 PortfolioValuationNotice 대응) */
const PortfolioValuationNotice = ({ asOf, fallbackCount }: Props) => (
  <View className="rounded-2xl border border-[#F4E7D5] bg-[#FFFAF2] px-4 py-3">
    <View className="flex-row flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <Text className="text-xs leading-5 text-[#725B3D]">평가 기준 {formatAsOfKst(asOf)}</Text>
      <Text className="text-xs font-bold leading-5 text-[#9A5C1C]">
        추정가 적용 {fallbackCount.toLocaleString('ko-KR')}장
      </Text>
    </View>
    <Text className="mt-1 text-xs leading-5 text-[#927A5B]">
      시세는 매일 23:30(KST)에 갱신됩니다.
      {fallbackCount > 0
        ? ' 시세가 없는 음반은 구매가와 저장된 판매가(없으면 정가) 중 큰 금액을 반영합니다.'
        : ''}
    </Text>
  </View>
);

export default PortfolioValuationNotice;
