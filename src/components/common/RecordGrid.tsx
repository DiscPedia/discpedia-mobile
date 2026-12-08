import type { ReactElement } from 'react';
import { FlatList, Text, View } from 'react-native';

import Record, { type RecordItem } from './Record';
import RecordSkeleton from './RecordSkeleton';
import { SkeletonGroup } from './Skeleton';

type Props = {
  items: RecordItem[];
  isPending: boolean;
  isError: boolean;
  errorText: string;
  emptyText: string;
  /** 검색창·필터처럼 목록과 함께 스크롤되는 영역 */
  ListHeaderComponent?: ReactElement;
};

const SKELETON_ROWS = 4;

/** 웹의 `grid grid-cols-2 gap-4` 목록 대응. 목록이 길어 FlatList로 그린다. */
const RecordGrid = ({
  items,
  isPending,
  isError,
  errorText,
  emptyText,
  ListHeaderComponent,
}: Props) => {
  return (
    <FlatList
      data={isPending ? [] : items}
      keyExtractor={(item) => String(item.id)}
      numColumns={2}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={
        isPending ? (
          // 목록과 같은 2열 · 같은 간격
          <SkeletonGroup className="gap-4">
            {Array.from({ length: SKELETON_ROWS }, (_, row) => (
              <View key={row} className="flex-row gap-4">
                <View className="flex-1">
                  <RecordSkeleton />
                </View>
                <View className="flex-1">
                  <RecordSkeleton />
                </View>
              </View>
            ))}
          </SkeletonGroup>
        ) : (
          <View className="rounded-2xl border border-gray-100 bg-white p-4">
            <Text className="text-sm text-gray-500">{isError ? errorText : emptyText}</Text>
          </View>
        )
      }
      columnWrapperClassName="gap-4"
      contentContainerClassName="gap-4 px-4 pb-10 pt-4"
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <View className="flex-1">
          <Record item={item} />
        </View>
      )}
    />
  );
};

export default RecordGrid;
