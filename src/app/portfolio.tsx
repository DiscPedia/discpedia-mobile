import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import PageHeader from '@/components/common/PageHeader';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';
import Spinner from '@/components/common/Spinner';
import PortfolioGenreChart from '@/components/portfolio/PortfolioGenreChart';
import PortfolioSummaryCard from '@/components/portfolio/PortfolioSummaryCard';
import PortfolioValuationNotice from '@/components/portfolio/PortfolioValuationNotice';
import PortfolioValueChart from '@/components/portfolio/PortfolioValueChart';
import { colors } from '@/constants/colors';
import { usePortfolioReport } from '@/hooks/portfolio';

/** 웹 PortfolioPage와 같은 기간 (최근 7개월) */
const PORTFOLIO_MONTHS = 7;

/** 리포트와 같은 순서: 총 자산 카드 · 평가 기준 안내 · 가치 추이 · 장르별 분포 */
const PortfolioSkeleton = () => (
  <SkeletonGroup className="gap-7">
    <View className="rounded-[22px] bg-white p-5">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Skeleton className="my-[3px] h-3.5 w-20" />
          <Skeleton className="mb-1 mt-2.5 h-8 w-44" />
          <Skeleton className="mb-0.5 mt-2.5 h-3 w-48" />
        </View>
        <Skeleton className="mt-1 h-6 w-16 rounded-full" />
      </View>
    </View>

    <View className="rounded-2xl border border-transparent bg-white px-4 py-3">
      <Skeleton className="my-1 h-3 w-3/5" />
      <Skeleton className="mb-1 mt-2 h-3 w-4/5" />
    </View>

    <View>
      <Skeleton className="my-1 h-5 w-24" />
      <View className="mt-3 rounded-[20px] border border-[#E8E9ED] bg-white px-1.5 py-2">
        <View className="w-full p-4" style={{ aspectRatio: 310 / 218 }}>
          <Skeleton className="flex-1 rounded-xl" />
        </View>
      </View>
    </View>

    <View>
      <Skeleton className="my-1 h-5 w-28" />
      <View className="mt-3 rounded-[20px] border border-[#E8E9ED] bg-white px-4 py-5">
        <Skeleton className="h-[150px] w-[150px] self-center rounded-full" />
        <View className="mt-4 flex-row flex-wrap justify-center gap-x-3 gap-y-2">
          <Skeleton className="my-0.5 h-3 w-24" />
          <Skeleton className="my-0.5 h-3 w-24" />
          <Skeleton className="my-0.5 h-3 w-24" />
        </View>
      </View>
    </View>
  </SkeletonGroup>
);

/** 포트폴리오 변동 내역 (웹 PortfolioPage 대응). 리포트 JSON 다운로드는 웹에만 둔다. */
export default function PortfolioScreen() {
  const router = useRouter();
  const portfolio = usePortfolioReport(PORTFOLIO_MONTHS);
  const report = portfolio.data;

  return (
    <View className="flex-1 bg-page">
      <PageHeader title="포트폴리오 리포트" fallback="/my-page" />
      <ScrollView contentContainerClassName="gap-7 px-5 pb-10 pt-5">
        {portfolio.isPending ? <PortfolioSkeleton /> : null}

        {portfolio.isError && !report ? (
          <View className="items-center rounded-2xl border border-red-200 bg-white p-5">
            <Text className="text-sm text-red-600">포트폴리오 리포트를 불러오지 못했습니다.</Text>
            <Pressable
              onPress={() => void portfolio.refetch()}
              disabled={portfolio.isFetching}
              accessibilityRole="button"
              accessibilityState={{ disabled: portfolio.isFetching, busy: portfolio.isFetching }}
              className="mt-4 flex-row items-center gap-2 rounded-full bg-[#172033] px-4 py-2">
              {portfolio.isFetching ? <Spinner color={colors.white} /> : null}
              <Text className="text-sm font-bold text-white">다시 시도</Text>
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
              className="mt-6 rounded-full bg-brand px-5 py-2.5">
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
