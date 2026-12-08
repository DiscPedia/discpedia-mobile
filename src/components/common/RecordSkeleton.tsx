import { View } from 'react-native';

import Skeleton from './Skeleton';

/** Record 카드와 같은 틀: 정사각 커버 + 제목 한 줄 + 아티스트·날짜 한 줄 */
const RecordSkeleton = () => (
  <View className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-md">
    <Skeleton className="aspect-square w-full rounded-none" />
    <View className="px-4 pb-4 pt-3">
      <Skeleton className="my-1 h-4 w-4/5" />
      <View className="mt-1 flex-row items-center justify-between gap-2">
        <Skeleton className="my-[3px] h-3.5 w-2/5" />
        <Skeleton className="h-3 w-12" />
      </View>
    </View>
  </View>
);

export default RecordSkeleton;
