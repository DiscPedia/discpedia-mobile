import { View } from 'react-native';

import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';

const SKELETON_COUNT = 12;

/** 아티스트 목록과 같은 3열: 동그라미(h-16 w-16) + 이름 한 줄 */
const ArtistGridSkeleton = () => (
  <SkeletonGroup className="flex-row flex-wrap pb-4">
    {Array.from({ length: SKELETON_COUNT }, (_, index) => (
      <View key={index} className="mb-6 w-1/3 items-center">
        <Skeleton className="h-16 w-16 rounded-full" />
        <Skeleton className="mb-px mt-2.5 h-3 w-12" />
      </View>
    ))}
  </SkeletonGroup>
);

type PickerSkeletonProps = {
  /** FavoriteArtistPicker의 showTitle과 같다 (온보딩에서만 큰 제목). */
  showTitle?: boolean;
};

/**
 * 기존 관심 아티스트를 받아오는 동안 FavoriteArtistPicker 자리에 놓는다.
 * 제목 · 안내 문구 · 검색창 · 목록 · 버튼이 같은 자리에 온다.
 */
export const FavoriteArtistPickerSkeleton = ({ showTitle = true }: PickerSkeletonProps) => (
  <View className="flex-1 px-5 py-6">
    {showTitle ? <Skeleton className="mb-[11px] mt-[3px] h-6 w-44" /> : null}
    <Skeleton className="my-0.5 h-3 w-56" />
    <Skeleton className="mt-4 h-11 rounded-[12px]" />
    <View className="mt-6 flex-1 overflow-hidden">
      <ArtistGridSkeleton />
    </View>
    <View className="pb-1 pt-2">
      <Skeleton className="h-12 rounded-[12px]" />
    </View>
  </View>
);

export default ArtistGridSkeleton;
