import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ReviewReportReason } from '@/apis/review';
import Spinner from '@/components/common/Spinner';
import { colors } from '@/constants/colors';

const REASONS: { value: ReviewReportReason; label: string }[] = [
  { value: 'SPAM', label: '스팸·광고' },
  { value: 'ABUSE', label: '욕설·혐오·괴롭힘' },
  { value: 'SEXUAL', label: '음란·선정적인 내용' },
  { value: 'PERSONAL_INFO', label: '개인정보 노출' },
  { value: 'OTHER', label: '기타' },
];

const DETAIL_MAX = 500;

type Props = {
  visible: boolean;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (reason: ReviewReportReason, detail: string) => void;
};

/** 리뷰 신고 사유 선택 시트 (웹 ReviewReportDialog 대응). 열 때마다 입력을 비운다. */
const ReviewReportSheet = ({ visible, submitting = false, onClose, onSubmit }: Props) => (
  <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    {visible ? <ReportForm submitting={submitting} onClose={onClose} onSubmit={onSubmit} /> : null}
  </Modal>
);

const ReportForm = ({ submitting, onClose, onSubmit }: Omit<Props, 'visible'>) => {
  const insets = useSafeAreaInsets();
  const [reason, setReason] = useState<ReviewReportReason | null>(null);
  const [detail, setDetail] = useState('');
  const disabled = !reason || submitting;

  return (
    // Android는 edge-to-edge라 두 플랫폼 모두 padding으로 키보드를 피한다.
    <KeyboardAvoidingView behavior="padding" className="flex-1">
      <Pressable
        className="flex-1 justify-end bg-black/40"
        onPress={onClose}
        accessibilityLabel="신고 닫기">
        <Pressable
          onPress={() => {}}
          className="rounded-t-2xl bg-white px-5 pt-5"
          style={{ paddingBottom: insets.bottom + 20 }}>
          <Text className="text-base font-bold text-gray-900">리뷰 신고</Text>
          <Text className="mt-1 text-xs text-gray-500">
            신고한 리뷰는 내 화면에서 바로 숨겨지고, 검토 후 조치합니다.
          </Text>

          <View className="mt-4 gap-2" accessibilityRole="radiogroup">
            {REASONS.map((item) => {
              const selected = reason === item.value;
              return (
                <Pressable
                  key={item.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => setReason(item.value)}
                  className={`flex-row items-center gap-3 rounded-xl border px-3 py-3 ${
                    selected ? 'border-gray-900 bg-gray-50' : 'border-gray-200'
                  }`}>
                  <View
                    className={`h-4 w-4 items-center justify-center rounded-full border ${
                      selected ? 'border-gray-900' : 'border-gray-300'
                    }`}>
                    {selected ? <View className="h-2 w-2 rounded-full bg-gray-900" /> : null}
                  </View>
                  <Text
                    className={`text-sm ${
                      selected ? 'font-semibold text-gray-900' : 'text-gray-700'
                    }`}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            value={detail}
            onChangeText={(text) => setDetail(text.slice(0, DETAIL_MAX))}
            placeholder="자세한 내용을 적어 주세요 (선택)"
            placeholderTextColor="#9CA3AF"
            multiline
            textAlignVertical="top"
            className="mt-3 h-20 rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900"
          />
          <Text className="mt-1 text-right text-[11px] text-gray-400">
            {detail.length}/{DETAIL_MAX}
          </Text>

          <View className="mt-3 flex-row gap-2">
            <Pressable
              onPress={onClose}
              className="h-11 flex-1 items-center justify-center rounded-xl bg-gray-100">
              <Text className="text-sm font-semibold text-gray-700">취소</Text>
            </Pressable>
            <Pressable
              disabled={disabled}
              accessibilityRole="button"
              accessibilityState={{ disabled, busy: submitting }}
              onPress={() => reason && onSubmit(reason, detail)}
              className={`h-11 flex-1 flex-row items-center justify-center gap-2 rounded-xl ${
                reason ? 'bg-gray-900' : 'bg-gray-300'
              }`}>
              {submitting ? <Spinner color={colors.white} /> : null}
              <Text className="text-sm font-semibold text-white">신고하기</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </KeyboardAvoidingView>
  );
};

export default ReviewReportSheet;
