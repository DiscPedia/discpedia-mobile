import { View } from 'react-native';

import Skeleton from '@/components/common/Skeleton';

/** NotificationCard와 같은 틀: 썸네일 + 배지·시각 줄 + 제목 + 본문 */
const NotificationCardSkeleton = () => (
  <View className="flex-row gap-3 rounded-2xl border border-transparent bg-white p-4">
    <Skeleton className="h-12 w-12 rounded-lg" />
    <View className="flex-1">
      <View className="flex-row items-center gap-2">
        <Skeleton className="h-4 w-12 rounded" />
        <Skeleton className="h-3 w-10" />
      </View>
      <Skeleton className="mt-2 h-4 w-3/5" />
      <Skeleton className="mb-1 mt-2 h-3 w-full" />
    </View>
  </View>
);

export default NotificationCardSkeleton;
