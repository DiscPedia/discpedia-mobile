import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { AI_MESSAGE_MAX_LENGTH } from '@/apis/ai/chat';
import { aiErrorMessage } from '@/apis/ai/errors';
import type { AiRecommendationCard as AiCard } from '@/apis/ai/recommendation';
import { Image } from '@/components/ui/image';
import {
  useDismissRecommendation,
  useRefreshRecommendations,
  useWeeklyRecommendations,
} from '@/hooks/ai';
import { getHighQualityCoverUrl } from '@/util/imageUtil';
import { ArrowRightIcon, CloseIcon } from '@/components/common/icons';
import Skeleton, { SkeletonGroup } from '@/components/common/Skeleton';
import { colors } from '@/constants/colors';

type Props = {
  onOpen: (initialMessage?: string) => void;
  onAlbumPress: (albumId: number) => void;
};

const HOME_LIMIT = 3;

// Uniwind에 그라데이션 유틸이 없어 카드 배경과 커버 자리만 expo-linear-gradient를 쓴다.
const coverGradients: [string, string][] = [
  ['#52D5C8', '#153B66'],
  ['#A38CFF', '#351064'],
  ['#FFDD3F', '#8C7100'],
];

const AlbumTile = ({
  album,
  index,
  onPress,
  onDismiss,
}: {
  album: AiCard;
  index: number;
  onPress: () => void;
  onDismiss: () => void;
}) => (
  <View className="relative min-w-0 flex-1">
    <Pressable onPress={onPress}>
      <LinearGradient
        colors={coverGradients[index % coverGradients.length]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ aspectRatio: 1, borderRadius: 12, overflow: 'hidden' }}>
        {album.coverImageUrl ? (
          <Image
            source={{ uri: getHighQualityCoverUrl(album.coverImageUrl) }}
            contentFit="cover"
            className="h-full w-full"
          />
        ) : null}
      </LinearGradient>
      <Text numberOfLines={1} className="mt-2 text-xs font-bold text-[#151923]">
        {album.title}
      </Text>
      <Text numberOfLines={1} className="mt-0.5 text-[11px] text-[#737985]">
        {album.artistName}
      </Text>
    </Pressable>
    <Pressable
      onPress={onDismiss}
      accessibilityLabel={`${album.title} 추천 숨기기`}
      hitSlop={8}
      className="absolute right-1 top-1 h-6 w-6 items-center justify-center rounded-full bg-black/45">
      <CloseIcon size={12} color={colors.white} />
    </Pressable>
  </View>
);

/** AlbumTile 3장 자리: 정사각 커버 + 제목 · 아티스트 줄. 카드 바탕이 옅은 색이라 검정을 옅게 깐다. */
const PlaceholderTiles = () => (
  <SkeletonGroup className="mt-5 flex-row gap-2.5">
    {coverGradients.map((colors) => (
      <View key={colors[0]} className="min-w-0 flex-1">
        <Skeleton className="aspect-square w-full rounded-xl bg-black/10" />
        <Skeleton className="mb-0.5 mt-2.5 h-3 w-3/4 bg-black/10" />
        <Skeleton className="mb-0.5 mt-1 h-2.5 w-1/2 bg-black/10" />
      </View>
    ))}
  </SkeletonGroup>
);

/** 홈 AI 추천 카드 (웹 AiRecommendationCard 대응). 주간 추천 3장과 AI 질문 입력. */
const AiRecommendationCard = ({ onOpen, onAlbumPress }: Props) => {
  const [message, setMessage] = useState('');
  const weekly = useWeeklyRecommendations(HOME_LIMIT);
  const refresh = useRefreshRecommendations(HOME_LIMIT);
  const dismiss = useDismissRecommendation(HOME_LIMIT);

  const data = weekly.data;
  const items = data?.items ?? [];
  const loading = weekly.isPending;
  const refreshing = refresh.isPending;
  const error = refresh.error ?? weekly.error;

  const heading = (() => {
    if (data?.status === 'READY' && data.tasteSummary) return data.tasteSummary;
    if (data?.status === 'NO_MATCH') return '이번 주에는 추천할 음반을 찾지 못했어요';
    return '내 취향에 맞는 음반을 찾아드려요';
  })();

  // 분석을 시작하거나 다시 해야 하는 상태. 버튼을 눌렀을 때만 모델을 호출한다.
  const needsAnalysis =
    !loading &&
    (data?.status === 'NOT_GENERATED' ||
      data?.status === 'NO_MATCH' ||
      (data?.status === 'READY' && items.length === 0));

  const submit = () => {
    const trimmed = message.trim();
    setMessage('');
    onOpen(trimmed || undefined);
  };

  return (
    <LinearGradient
      colors={['#FFF9D9', '#FFF0E4']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 28, padding: 20, overflow: 'hidden' }}>
      <Pressable accessibilityLabel="AI 음반 추천 채팅 열기" onPress={() => onOpen()}>
        <View className="flex-row items-center gap-2">
          <Text className="overflow-hidden rounded-lg bg-black px-2.5 py-1.5 text-xs font-bold text-[#FFDC39]">
            AI 추천
          </Text>
          <Text className="text-xs font-medium text-[#B45320]">
            {data?.stale ? '지난주 추천' : '매주 월요일 업데이트'}
          </Text>
        </View>
        {loading ? (
          // 취향 요약은 보통 두 줄이다
          <View className="mt-5">
            <Skeleton className="my-[3px] h-6 w-11/12 bg-black/10" />
            <Skeleton className="my-[3px] h-6 w-3/5 bg-black/10" />
          </View>
        ) : (
          <Text className="mt-5 text-2xl font-extrabold leading-tight text-[#111827]">
            {heading}
          </Text>
        )}
        <Text className="mt-3 text-sm leading-6 text-[#625F5B]">
          내 컬렉션과 리뷰를 바탕으로 취향에 맞는 음반을 찾아드려요.
        </Text>
      </Pressable>

      {loading || refreshing ? (
        <PlaceholderTiles />
      ) : items.length > 0 ? (
        <View className="mt-5 flex-row gap-2.5">
          {items.map((album, index) => (
            <AlbumTile
              key={album.albumId}
              album={album}
              index={index}
              onPress={() => onAlbumPress(album.albumId)}
              onDismiss={() => dismiss.mutate(album.albumId)}
            />
          ))}
        </View>
      ) : null}

      {refreshing ? (
        <Text className="mt-3 text-center text-xs text-[#9A6A4D]">
          취향을 분석하고 있어요. 몇 초 걸릴 수 있어요.
        </Text>
      ) : null}

      {error && !refreshing ? (
        <Text className="mt-3 text-xs text-brand-ink">{aiErrorMessage(error)}</Text>
      ) : null}

      {needsAnalysis && !refreshing ? (
        <Pressable
          onPress={() => refresh.mutate()}
          className="mt-4 h-11 items-center justify-center rounded-full bg-black">
          <Text className="text-sm font-bold text-white">
            {data?.status === 'NOT_GENERATED' ? '내 취향 분석하기' : '다시 분석하기'}
          </Text>
        </Pressable>
      ) : null}

      <View className="mt-5 h-13 flex-row items-center rounded-full bg-white p-1.5 pl-4 shadow-sm">
        <TextInput
          value={message}
          onChangeText={setMessage}
          onSubmitEditing={submit}
          maxLength={AI_MESSAGE_MAX_LENGTH}
          returnKeyType="send"
          placeholder="어떤 음반 찾으세요? AI에게 물어보기"
          placeholderTextColor="#A8AEBA"
          accessibilityLabel="AI에게 음반 추천 요청하기"
          className="min-w-0 flex-1 text-sm text-[#171B24]"
        />
        <Pressable
          onPress={submit}
          accessibilityLabel="AI에게 질문 보내기"
          className="h-10 w-10 items-center justify-center rounded-full bg-black">
          <ArrowRightIcon color={colors.white} />
        </Pressable>
      </View>
    </LinearGradient>
  );
};

export default AiRecommendationCard;
