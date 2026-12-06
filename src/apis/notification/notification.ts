import { call } from '../auth/ApiService';
import { unwrapData, unwrapPage } from '../apiResponse';
import type { PageResponse } from '../commontype';

/** 알림 API (백엔드 V1NotificationController 계약, 웹 src/apis/notification과 같은 형태) */

/** 백엔드 P2ApiEnums.NotificationType */
export type NotificationType =
  | 'ARTIST_NEW_RELEASE'
  | 'PREORDER_REMINDER'
  | 'PRICE_TARGET_REACHED'
  | 'PRICE_CHANGE'
  | 'REVIEW_LIKE';

export type NotificationReadFilter = 'ALL' | 'UNREAD' | 'READ';

/** 알림을 눌렀을 때의 이동 대상. 앨범 알림이면 type=ALBUM_DETAIL, targetId=알라딘 itemId */
export type NotificationAction = {
  type: string;
  targetId: string | null;
  deepLink: string | null;
};

export type NotificationItem = {
  notificationId: number;
  type: NotificationType;
  title: string;
  body: string;
  imageUrl: string | null;
  action: NotificationAction | null;
  read: boolean;
  readAt: string | null;
  createdAt: string;
};

export type NotificationPage = PageResponse<NotificationItem> & {
  /** 목록 필터와 관계없는 전체 읽지 않은 알림 수 */
  unreadCount: number;
};

/** GET/PATCH /api/v1/me/notification-settings (백엔드 실제 계약) */
export type NotificationSettings = {
  notificationsEnabled: boolean;
  /** 기기에 FCM 푸시를 받을지. 기본 false, 알림 권한을 허용하면 true로 보낸다 (lib/push.ts) */
  pushEnabled: boolean;
  artistNewReleaseEnabled: boolean;
  preorderReminderEnabled: boolean;
  priceAlertEnabled: boolean;
  /** 내 리뷰에 다른 사람이 좋아요를 눌렀을 때 */
  reviewLikeEnabled: boolean;
  updatedAt: string | null;
};

/** PATCH로 바꿀 수 있는 토글 */
export type NotificationToggleKey = Exclude<keyof NotificationSettings, 'updatedAt'>;

export type GetNotificationsParams = {
  type?: NotificationType;
  read?: NotificationReadFilter;
  page?: number;
  size?: number;
};

/** GET /api/v1/notifications?type=&read=&page=&size= */
export const getNotifications = async (
  params: GetNotificationsParams = {},
): Promise<NotificationPage> => {
  const { type, read = 'ALL', page = 0, size = 20 } = params;
  const query = new URLSearchParams({ read, page: String(page), size: String(size) });
  if (type) query.set('type', type);

  const res = await call(`/api/v1/notifications?${query.toString()}`, 'GET');
  const unreadCount = unwrapData<{ unreadCount?: number }>(res).unreadCount;
  return {
    ...unwrapPage<NotificationItem>(res),
    unreadCount: typeof unreadCount === 'number' ? unreadCount : 0,
  };
};

/** GET /api/v1/notifications/unread-count */
export const getUnreadCount = async (): Promise<number> => {
  const res = await call('/api/v1/notifications/unread-count', 'GET');
  return unwrapData<{ unreadCount: number }>(res).unreadCount;
};

/** PUT /api/v1/notifications/{notificationId}/read */
export const readNotification = async (notificationId: number): Promise<void> => {
  await call(`/api/v1/notifications/${notificationId}/read`, 'PUT');
};

/** PUT /api/v1/notifications/read-all */
export const readAllNotifications = async (): Promise<void> => {
  await call('/api/v1/notifications/read-all', 'PUT');
};

/** GET /api/v1/me/notification-settings */
export const getNotificationSettings = async (): Promise<NotificationSettings> => {
  const res = await call('/api/v1/me/notification-settings', 'GET');
  return unwrapData<NotificationSettings>(res);
};

/** PATCH /api/v1/me/notification-settings — 바뀐 항목만 보낸다 */
export const updateNotificationSettings = async (
  patch: Partial<Record<NotificationToggleKey, boolean>>,
): Promise<NotificationSettings> => {
  const res = await call('/api/v1/me/notification-settings', 'PATCH', patch);
  return unwrapData<NotificationSettings>(res);
};

/** 알림을 눌렀을 때 열 앨범(알라딘 itemId). 앨범 알림이 아니면 null */
export const albumIdFromNotification = (item: NotificationItem): number | null => {
  const targetId = item.action?.targetId;
  if (item.action?.type !== 'ALBUM_DETAIL' || !targetId || !/^\d+$/.test(targetId)) return null;
  const id = Number(targetId);
  return Number.isSafeInteger(id) ? id : null;
};
