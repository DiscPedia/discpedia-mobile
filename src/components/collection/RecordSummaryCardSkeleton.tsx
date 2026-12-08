import { View } from 'react-native';

import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';

/** RecordSummaryCard와 같은 틀: 커버(h-12 w-12) + 음반명·아티스트 */
const RecordSummaryCardSkeleton = () => (
  <SkeletonGroup className="px-4">
    <View className="flex-row items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <Skeleton className="h-12 w-12 rounded-xl" />
      <View className="flex-1">
        <Skeleton className="my-[3px] h-3.5 w-3/5" />
        <Skeleton className="mb-0.5 mt-1.5 h-3 w-2/5" />
      </View>
    </View>
  </SkeletonGroup>
);

export default RecordSummaryCardSkeleton;
