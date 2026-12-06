import type { NotificationType } from '@/apis/notification/notification';

type NotificationMeta = {
  label: string;
  badge: string;
  badgeText: string;
  iconBg: string;
  icon: string;
};

/** 알림 종류별 배지 문구와 색 (웹 notificationMeta와 같은 구성) */
const NOTIFICATION_META: Record<NotificationType, NotificationMeta> = {
  ARTIST_NEW_RELEASE: {
    label: '신보',
    badge: 'bg-blue-50',
    badgeText: 'text-blue-600',
    iconBg: 'bg-blue-50',
    icon: '♪',
  },
  PREORDER_REMINDER: {
    label: '예약판매',
    badge: 'bg-violet-50',
    badgeText: 'text-violet-600',
    iconBg: 'bg-violet-50',
    icon: 'D',
  },
  PRICE_TARGET_REACHED: {
    label: '목표가',
    badge: 'bg-green-50',
    badgeText: 'text-green-700',
    iconBg: 'bg-green-50',
    icon: '₩',
  },
  PRICE_CHANGE: {
    label: '시세',
    badge: 'bg-amber-50',
    badgeText: 'text-amber-700',
    iconBg: 'bg-amber-50',
    icon: '↕',
  },
  REVIEW_LIKE: {
    label: '좋아요',
    badge: 'bg-red-50',
    badgeText: 'text-red-500',
    iconBg: 'bg-red-50',
    icon: '♥',
  },
};

/** 백엔드에 새 종류가 생겨도 화면이 깨지지 않게 기본값을 쓴다 */
export const getNotificationMeta = (type: string): NotificationMeta =>
  NOTIFICATION_META[type as NotificationType] ?? {
    label: '알림',
    badge: 'bg-gray-100',
    badgeText: 'text-gray-600',
    iconBg: 'bg-gray-100',
    icon: '•',
  };

/** 필터 칩: 전체 + 알림 종류 */
export const NOTIFICATION_FILTERS: { label: string; type?: NotificationType }[] = [
  { label: '전체' },
  { label: '신보', type: 'ARTIST_NEW_RELEASE' },
  { label: '예약판매', type: 'PREORDER_REMINDER' },
  { label: '목표가', type: 'PRICE_TARGET_REACHED' },
  { label: '시세', type: 'PRICE_CHANGE' },
  { label: '좋아요', type: 'REVIEW_LIKE' },
];

/** "10분 전", "3시간 전", "4일 전" */
export const formatTimeAgo = (iso: string, now = Date.now()) => {
  const diffMin = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return '방금';
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  return `${Math.floor(diffHour / 24)}일 전`;
};

/** 목록 섹션 구분: 오늘 / 이번 주 / 이전 */
export const getSectionTitle = (iso: string, now = new Date()) => {
  const date = new Date(iso);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (date.getTime() >= startOfToday) return '오늘';
  if (date.getTime() >= startOfToday - 6 * 24 * 60 * 60 * 1000) return '이번 주';
  return '이전';
};

/** 홈 '관심 아티스트 소식'에 보여줄 알림 종류 (신보·예약판매) */
export const ARTIST_NEWS_TYPES: readonly string[] = ['ARTIST_NEW_RELEASE', 'PREORDER_REMINDER'];
