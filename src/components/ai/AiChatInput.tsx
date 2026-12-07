import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AI_MESSAGE_MAX_LENGTH } from '@/apis/ai/chat';
import { ArrowUpIcon } from '@/components/common/icons';
import { colors } from '@/constants/colors';

type Props = {
  value: string;
  isSending: boolean;
  onChange: (value: string) => void;
  onSend: () => void;
};

/** AI 질문 입력창 (웹 AiChatInput 대응). 여러 줄 입력, 보내기는 버튼으로. */
const AiChatInput = ({ value, isSending, onChange, onSend }: Props) => {
  const insets = useSafeAreaInsets();
  const canSend = value.trim().length > 0 && !isSending;

  return (
    <View
      className="flex-row items-end gap-2 border-t border-black/5 bg-white px-4 pt-3"
      style={{ paddingBottom: Math.max(16, insets.bottom) }}>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline
        maxLength={AI_MESSAGE_MAX_LENGTH}
        placeholder="원하는 음반을 말해보세요"
        placeholderTextColor="#A7AEBB"
        accessibilityLabel="AI에게 보낼 메시지"
        className="max-h-28 min-h-12 flex-1 rounded-[24px] bg-[#F3F4F6] px-4 py-3 text-sm leading-6 text-[#151923]"
      />
      <Pressable
        onPress={onSend}
        disabled={!canSend}
        accessibilityLabel="메시지 보내기"
        className={`h-12 w-12 items-center justify-center rounded-full ${
          canSend ? 'bg-black' : 'bg-[#C9CDD4]'
        }`}>
        <ArrowUpIcon color={colors.white} />
      </Pressable>
    </View>
  );
};

export default AiChatInput;
