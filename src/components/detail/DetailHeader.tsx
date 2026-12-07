import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackButton from '@/components/common/BackButton';
import { ExternalLinkIcon, HeartIcon } from '@/components/common/icons';
import { colors } from '@/constants/colors';

type Props = {
  onBack: () => void;
  onToggleLike?: () => void;
  onOpenProduct?: () => void;
  liked?: boolean;
  likeDisabled?: boolean;
};

/** 히어로 이미지 위에 떠 있는 헤더 (웹과 동일하게 absolute). */
const DetailHeader = ({
  onBack,
  onToggleLike,
  onOpenProduct,
  liked = false,
  likeDisabled = false,
}: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="absolute left-0 right-0 flex-row items-center justify-between px-4"
      style={{ top: insets.top + 8 }}>
      <BackButton onPress={onBack} />
      <View className="flex-row items-center gap-2">
        <Pressable
          accessibilityLabel={liked ? '위시리스트에서 삭제' : '위시리스트에 추가'}
          accessibilityState={{ selected: liked, disabled: likeDisabled }}
          disabled={likeDisabled}
          onPress={onToggleLike}
          className="h-9 w-9 items-center justify-center rounded-full border border-black/5 bg-white shadow-sm">
          <HeartIcon filled={liked} color={liked ? colors.danger : colors.ink} />
        </Pressable>
        <Pressable
          accessibilityLabel="상품 페이지 열기"
          onPress={onOpenProduct}
          className="h-9 w-9 items-center justify-center rounded-full border border-black/5 bg-white shadow-sm">
          <ExternalLinkIcon />
        </Pressable>
      </View>
    </View>
  );
};

export default DetailHeader;
