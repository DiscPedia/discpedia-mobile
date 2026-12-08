import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { PieIcon, SearchIcon, StarIcon, TrendUpIcon } from '@/components/common/icons';
import { colors } from '@/constants/colors';

const BENEFITS = [
  {
    key: 'value',
    title: '컬렉션의 가치',
    body: '매일 갱신되는 시세로 총 가치와 변화를 보여 줘요.',
    icon: <TrendUpIcon color={colors.brandInk} />,
  },
  {
    key: 'genre',
    title: '장르 분포',
    body: '어떤 음악을 많이 모았는지 한눈에 봐요.',
    icon: <PieIcon color={colors.brandInk} />,
  },
  {
    key: 'ai',
    title: '취향에 맞는 추천',
    body: '등록한 음반을 바탕으로 AI가 음반을 골라 줘요.',
    icon: <StarIcon size={20} color={colors.brandInk} />,
  },
];

type Props = {
  /** 검색어가 있으면 탐색 탭의 검색 결과로, 없으면 탐색 탭으로 간다 */
  onSearch: (keyword: string) => void;
  onSkip: () => void;
};

/**
 * 온보딩 마지막 단계 (웹 /welcome 대응). 음반을 하나라도 등록해야 포트폴리오와 추천이 채워지므로
 * 첫 등록으로 이끈다. 건너뛸 수 있다.
 */
const FirstAlbumStep = ({ onSearch, onSkip }: Props) => {
  const [keyword, setKeyword] = useState('');
  const submit = () => onSearch(keyword.trim());

  return (
    // Android는 edge-to-edge라 두 플랫폼 모두 padding으로 키보드를 피한다.
    <KeyboardAvoidingView behavior="padding" className="flex-1">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="flex-grow px-5 pb-6 pt-12">
        <Text className="text-[24px] font-extrabold leading-tight text-gray-900">
          가지고 있는 음반을{'\n'}하나 등록해 볼까요?
        </Text>
        <Text className="mt-2 text-sm leading-6 text-gray-600">
          음반을 등록하면 이런 것들을 볼 수 있어요.
        </Text>

        <View className="mt-6 overflow-hidden rounded-2xl bg-white">
          {BENEFITS.map((item, index) => (
            <View
              key={item.key}
              className={`flex-row items-center gap-3 px-4 py-4 ${
                index > 0 ? 'border-t border-gray-100' : ''
              }`}>
              <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-soft">
                {item.icon}
              </View>
              <View className="min-w-0 flex-1">
                <Text className="text-sm font-semibold text-gray-900">{item.title}</Text>
                <Text className="mt-0.5 text-[13px] leading-5 text-gray-600">{item.body}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text className="mt-6 text-sm font-semibold text-gray-900">
          음반이나 아티스트 이름으로 찾기
        </Text>
        <View className="mt-2 flex-row items-center gap-3 rounded-full border border-gray-200 bg-white px-4">
          <SearchIcon color="#99A1AF" />
          <TextInput
            value={keyword}
            onChangeText={setKeyword}
            onSubmitEditing={submit}
            placeholder="예) 아이유, Abbey Road"
            placeholderTextColor="#6b7280"
            returnKeyType="search"
            accessibilityLabel="음반이나 아티스트 이름으로 찾기"
            className="h-12 flex-1 text-sm text-gray-900"
          />
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={submit}
          className="mt-3 h-12 items-center justify-center rounded-[12px] bg-[#050505]">
          <Text className="text-[15px] font-semibold text-white">음반 찾기</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onSkip}
          className="mt-auto h-12 items-center justify-center self-center px-4">
          <Text className="text-sm font-semibold text-gray-600">나중에 할게요</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default FirstAlbumStep;
