import { View } from 'react-native';

import Skeleton from '@/components/common/Skeleton';

/** SettingToggleRow와 같은 틀: 제목 · 설명 · 토글 자리 */
const SettingToggleRowSkeleton = () => (
  <View className="flex-row items-center gap-3 px-4 py-3.5">
    <View className="flex-1">
      <Skeleton className="my-0.5 h-3.5 w-32" />
      <Skeleton className="mb-0.5 mt-1 h-3 w-48" />
    </View>
    <Skeleton className="h-6 w-10 rounded-full" />
  </View>
);

export default SettingToggleRowSkeleton;
