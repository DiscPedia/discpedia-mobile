import { useQuery } from '@tanstack/react-query';

import { getPortfolioReport } from '@/apis/portfolio/portfolio';

/** 컬렉션이 바뀌면 hooks/collection.ts가 ['portfolio']를 무효화한다 */
export const usePortfolioReport = (months: number) =>
  useQuery({
    queryKey: ['portfolio', 'report', months],
    queryFn: () => getPortfolioReport(months),
  });
