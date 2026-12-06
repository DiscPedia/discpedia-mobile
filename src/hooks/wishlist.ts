import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createCollection,
  deleteWishlist,
  getCollectionAlbumAladinItemId,
  getCollectionItems,
  type CollectionItem,
} from '@/apis/collection/collection';
import type { PageResponse } from '@/apis/commontype';

export const wishlistKeys = {
  all: ['collections', 'wishlist'] as const,
};

/** 위시리스트는 컬렉션 목록에서 status=WISHLIST로 걸러 쓴다 (전용 조회 API 없음). */
export const useWishlistItems = () =>
  useQuery({
    queryKey: wishlistKeys.all,
    queryFn: () => getCollectionItems({ status: 'WISHLIST', page: 0, size: 100 }),
  });

type ToggleWishlistArgs = {
  aladinItemId: number;
  isWishlisted: boolean;
  purchasePrice?: number;
};

export const useToggleWishlist = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ aladinItemId, isWishlisted, purchasePrice }: ToggleWishlistArgs) => {
      if (isWishlisted) {
        await deleteWishlist(aladinItemId);
        return;
      }

      await createCollection({
        aladinItemId,
        status: 'WISHLIST',
        condition: 'NEW',
        purchasePrice,
      });
    },
    // 하트가 바로 바뀌도록 목록 캐시를 먼저 고치고, 실패하면 되돌린다.
    onMutate: async ({ aladinItemId, isWishlisted }: ToggleWishlistArgs) => {
      await queryClient.cancelQueries({ queryKey: wishlistKeys.all });
      const prev = queryClient.getQueryData<PageResponse<CollectionItem>>(wishlistKeys.all);
      if (prev) {
        const items = isWishlisted
          ? prev.items.filter((item) => getCollectionAlbumAladinItemId(item.album) !== aladinItemId)
          : [
              ...prev.items,
              // 서버 응답 전까지 하트 표시에만 쓰는 임시 항목
              {
                collectionItemId: -aladinItemId,
                album: { aladinItemId } as CollectionItem['album'],
                status: 'WISHLIST',
              } as CollectionItem,
            ];
        queryClient.setQueryData(wishlistKeys.all, { ...prev, items });
      }
      return { prev };
    },
    onError: (_err, _args, context) => {
      if (context?.prev) queryClient.setQueryData(wishlistKeys.all, context.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: wishlistKeys.all }),
  });
};
