import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import BackHeader from '@/components/common/BackHeader';
import PortfolioGenreChart from '@/components/portfolio/PortfolioGenreChart';
import PortfolioSummaryCard from '@/components/portfolio/PortfolioSummaryCard';
import PortfolioValuationNotice from '@/components/portfolio/PortfolioValuationNotice';
import PortfolioValueChart from '@/components/portfolio/PortfolioValueChart';
import { usePortfolioReport } from '@/hooks/portfolio';

/** 웹 PortfolioPage와 같은 기간 (최근 7개월) */
const PORTFOLIO_MONTHS = 7;

/** 포트폴리오 변동 내역 (웹 PortfolioPage 대응). 리포트 JSON 다운로드는 웹에만 둔다. */
export default function PortfolioScreen() {
  const router = useRouter();
  const portfolio = usePortfolioReport(PORTFOLIO_MONTHS);
  const report = portfolio.data;

  return (
    <View className="flex-1 bg-[#F7F7F8]">
      <BackHeader title="포트폴리오" fallback="/my-page" />
      <ScrollView contentContainerClassName="gap-7 px-5 pb-10 pt-5">
        {portfolio.isPending ? (
          <View className="gap-6">
            <View className="h-[121px] rounded-[22px] bg-white" />
            <View className="h-[245px] rounded-[20px] bg-white" />
            <View className="h-[278px] rounded-[20px] bg-white" />
          </View>
        ) : null}

        {portfolio.isError && !report ? (
          <View className="items-center rounded-2xl border border-red-200 bg-white p-5">
            <Text className="text-sm text-red-600">포트폴리오 리포트를 불러오지 못했습니다.</Text>
            <Pressable
              onPress={() => void portfolio.refetch()}
              disabled={portfolio.isFetching}
              className="mt-4 rounded-full bg-[#172033] px-4 py-2">
              <Text className="text-sm font-bold text-white">
                {portfolio.isFetching ? '불러오는 중…' : '다시 시도'}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {report && report.ownedCount === 0 ? (
          <View className="items-center rounded-[22px] border border-[#E8E9ED] bg-white px-6 py-12">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-[#FFF3E8]">
              <Text className="text-2xl">♫</Text>
            </View>
            <Text className="mt-4 text-lg font-extrabold text-[#1F2937]">
              보유 중인 음반이 없어요
            </Text>
            <Text className="mt-2 text-center text-sm leading-6 text-[#7B8493]">
              컬렉션에 음반을 추가하면 가치와 장르 분포를 확인할 수 있어요.
            </Text>
            <Pressable
              onPress={() => router.navigate('/collection')}
              className="mt-6 rounded-full bg-[#FF6818] px-5 py-2.5">
              <Text className="text-sm font-bold text-white">내 컬렉션 보기</Text>
            </Pressable>
          </View>
        ) : null}

        {report && report.ownedCount > 0 ? (
          <>
            <PortfolioSummaryCard
              totalValue={report.totalValue}
              changeAmount={report.changeAmount}
              changeRate={report.changeRate}
            />
            <PortfolioValuationNotice asOf={report.asOf} fallbackCount={report.fallbackCount} />
            <PortfolioValueChart values={report.valueHistory} />
            <PortfolioGenreChart genres={report.genreDistribution} albumCount={report.ownedCount} />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}
