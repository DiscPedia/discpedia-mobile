import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackButton from '@/components/common/BackButton';

type Props = {
  title: string;
  onBack: () => void;
};

const AddCollectionHeader = ({ title, onBack }: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center gap-3 px-4 pt-4">
        <BackButton onPress={onBack} />
        <Text className="flex-1 text-center text-base font-semibold text-gray-900">{title}</Text>
        <View className="w-9" />
      </View>
    </View>
  );
};

export default AddCollectionHeader;
