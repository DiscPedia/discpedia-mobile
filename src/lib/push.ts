import {
  AuthorizationStatus,
  getInitialNotification,
  getMessaging,
  getToken,
  hasPermission,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  requestPermission,
  type RemoteMessage,
} from '@react-native-firebase/messaging';
import Constants from 'expo-constants';
import { randomUUID } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { PermissionsAndroid, Platform } from 'react-native';

import { updateNotificationSettings } from '@/apis/notification/notification';
import { deletePushDevice, registerPushDevice } from '@/apis/push';

import { albumIdFromPushData } from './push-target';

/**
 * FCM 푸시 (네이티브). 웹은 push.web.ts가 대신한다.
 *
 * - installationId: 설치별 UUID. 백엔드가 이 값으로 기기를 식별해 토큰을 갱신한다.
 * - deviceId: 등록 응답의 id. 로그아웃·권한 철회 때 기기 해제에 쓴다.
 * - prompted: 이 설치에서 알림 권한 요청을 이미 했는지. 앱이 켜질 때마다 다시 묻지 않게 한다.
 */
const KEYS = {
  installationId: 'pushInstallationId',
  deviceId: 'pushDeviceId',
  prompted: 'pushPermissionPrompted',
} as const;

const messaging = () => getMessaging();

const isGranted = (status: number) =>
  status === AuthorizationStatus.AUTHORIZED || status === AuthorizationStatus.PROVISIONAL;

/** Android 13(API 33)부터 알림 표시에 런타임 권한이 필요하다. 그 아래는 설치 시 허용된다. */
const needsAndroidRuntimePermission = () =>
  Platform.OS === 'android' && Number(Platform.Version) >= 33;

const checkPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'ios') return isGranted(await hasPermission(messaging()));
  if (needsAndroidRuntimePermission()) {
    return PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  }
  return true;
};

const askPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'ios') return isGranted(await requestPermission(messaging()));
  if (needsAndroidRuntimePermission()) {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  }
  return true;
};

const getInstallationId = async () => {
  const stored = await SecureStore.getItemAsync(KEYS.installationId);
  if (stored) return stored;

  const created = randomUUID();
  await SecureStore.setItemAsync(KEYS.installationId, created);
  return created;
};

const registerToken = async (token: string) => {
  const device = await registerPushDevice({
    installationId: await getInstallationId(),
    platform: 'FCM',
    token,
    appVersion: Constants.expoConfig?.version,
  });
  await SecureStore.setItemAsync(KEYS.deviceId, String(device.deviceId));
};

/** 등록된 기기가 있으면 서버에서 해제한다. 로그인 상태(토큰이 있을 때)에서 불러야 한다. */
export const unregisterPushDevice = async () => {
  const deviceId = Number(await SecureStore.getItemAsync(KEYS.deviceId));
  if (!deviceId) return;

  await deletePushDevice(deviceId);
  await SecureStore.deleteItemAsync(KEYS.deviceId);
};

let syncing: Promise<void> | null = null;

/**
 * 로그인 상태에서 알림 권한과 서버의 기기 등록을 맞춘다. 로그인 직후와 앱이 다시 켜질 때 부른다.
 *
 * - 이 설치에서 처음이면 권한을 묻고, 허용하면 푸시 수신 동의(pushEnabled: true)도 보낸다.
 * - 그 뒤로는 묻지 않고 현재 권한만 본다. 허용이면 등록·갱신, 철회됐으면 기기를 해제한다.
 */
export const syncPushRegistration = () => {
  syncing ??= (async () => {
    try {
      const firstTime = !(await SecureStore.getItemAsync(KEYS.prompted));
      const granted = firstTime ? await askPermission() : await checkPermission();

      if (!granted) {
        if (firstTime) await SecureStore.setItemAsync(KEYS.prompted, '1');
        await unregisterPushDevice();
        return;
      }

      // 동의를 토큰 등록보다 먼저 보낸다. iOS는 권한 직후 APNs 등록이 늦어 getToken이
      // 실패할 수 있는데, 그때도 동의는 남고 토큰은 onTokenRefresh에서 등록된다.
      // 동의 전송이 성공한 뒤에야 '물어봤음'으로 기록해서, 실패하면 다음에 다시 보낸다.
      if (firstTime) {
        await updateNotificationSettings({ pushEnabled: true });
        await SecureStore.setItemAsync(KEYS.prompted, '1');
      }
      await registerToken(await getToken(messaging()));
    } finally {
      syncing = null;
    }
  })();
  return syncing;
};

/**
 * 온보딩에서 알림 권한을 따로 물어야 하는지.
 * 이 설치에서 이미 물어봤거나, 권한이 이미 있거나 필요 없는 기기면 false.
 */
export const shouldAskPushPermission = async (): Promise<boolean> => {
  if (await SecureStore.getItemAsync(KEYS.prompted)) return false;
  return !(await checkPermission());
};

/**
 * 온보딩의 알림 안내에서 '나중에'를 고른 경우. 시스템 권한 창을 띄우지 않고 '물어봤음'으로만
 * 기록해서, 홈에 들어가자마자 권한 창이 뜨지 않게 한다. 나중에 알림 설정에서 켤 수 있다.
 */
export const declinePushPrompt = () => SecureStore.setItemAsync(KEYS.prompted, '1');

/**
 * 알림 설정에서 푸시를 켤 때 부른다. 권한이 없으면 시스템 권한 창을 띄우고, 허용되면 기기를 등록한다.
 * 허용되지 않으면(거부했거나 다시 묻지 않음 상태) false. 그때는 기기 설정에서 켜야 한다.
 */
export const ensurePushPermission = async (): Promise<boolean> => {
  const granted = (await checkPermission()) || (await askPermission());
  await SecureStore.setItemAsync(KEYS.prompted, '1');
  if (!granted) return false;

  await registerToken(await getToken(messaging()));
  return true;
};

/**
 * 이 기기의 FCM 토큰 (테스트용 확인 화면에서 쓴다). 알림 권한이 없으면 null.
 * Firebase 콘솔의 '테스트 메시지 전송'에 넣으면 이 기기로만 보낼 수 있다.
 */
export const getPushToken = async (): Promise<string | null> => {
  if (!(await checkPermission())) return null;
  return getToken(messaging());
};

/** 앱을 보고 있을 때 온 푸시. 시스템 알림이 뜨지 않으므로 앱 안 배너로 보여준다. */
export type ForegroundPush = {
  title: string;
  body: string;
  /** 탭했을 때 열 음반. 없으면 null */
  albumId: number | null;
};

type PushListeners = {
  /** 알림을 탭해서 앱이 열렸을 때. 열 음반이 없으면 부르지 않는다. */
  onOpenAlbum: (albumId: number) => void;
  /** 앱을 보고 있는 중에 푸시가 왔을 때 (안드로이드·iOS 모두 시스템 알림은 뜨지 않는다) */
  onForegroundMessage: (push: ForegroundPush) => void;
};

// 앱을 알림으로 처음 열었을 때의 메시지는 한 번만 처리한다 (재로그인 등으로 다시 구독해도).
let initialHandled = false;

/** 토큰 갱신·포그라운드 수신·알림 탭을 구독한다. 반환값을 부르면 해제된다. */
export const subscribePush = ({ onOpenAlbum, onForegroundMessage }: PushListeners) => {
  const open = (message: RemoteMessage | null) => {
    const albumId = albumIdFromPushData(message?.data);
    if (albumId !== null) onOpenAlbum(albumId);
  };

  const unsubscribes = [
    onTokenRefresh(messaging(), (token) => {
      void checkPermission()
        .then((granted) => (granted ? registerToken(token) : undefined))
        .catch((err) => console.error('[push] 토큰 갱신 등록 실패', err));
    }),
    onMessage(messaging(), (message) =>
      onForegroundMessage({
        title: message.notification?.title ?? '새 알림',
        body: message.notification?.body ?? '',
        albumId: albumIdFromPushData(message.data),
      }),
    ),
    onNotificationOpenedApp(messaging(), open),
  ];

  if (!initialHandled) {
    initialHandled = true;
    void getInitialNotification(messaging()).then(open);
  }

  return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
};
