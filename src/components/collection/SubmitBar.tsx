import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Spinner from '@/components/common/Spinner';
import { colors } from '@/constants/colors';

type Props = {
  label: string;
  onSubmit: () => void;
  disabled?: boolean;
  /** 제출을 처리하는 중. 모양은 그대로 두고 글자 앞에 스피너를 보이며, 다시 누를 수 없다. */
  loading?: boolean;
};

/** 화면 하단에 고정되는 제출 버튼 (웹의 fixed SubmitBar 대응). */
const SubmitBar = ({ label, onSubmit, disabled = false, loading = false }: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="absolute bottom-0 left-0 right-0 px-4"
      style={{ paddingBottom: insets.bottom + 16 }}>
      <Pressable
        onPress={onSubmit}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityState={{ disabled: disabled || loading, busy: loading }}
        className={`h-12 flex-row items-center justify-center gap-2 rounded-2xl ${
          disabled ? 'bg-gray-300' : 'bg-black shadow-lg'
        }`}>
        {loading ? <Spinner color={colors.white} /> : null}
        <Text className="text-sm font-semibold text-white">{label}</Text>
      </Pressable>
    </View>
  );
};

export default SubmitBar;
