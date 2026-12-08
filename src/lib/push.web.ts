/** 웹: FCM 푸시를 쓰지 않는다. 네이티브(push.ts)와 같은 함수를 아무 일도 하지 않게 둔다. */
export const unregisterPushDevice = async () => {};

export const syncPushRegistration = async () => {};

export const shouldAskPushPermission = async () => false;

export const declinePushPrompt = async () => {};

export const ensurePushPermission = async () => true;

export const getPushToken = async (): Promise<string | null> => null;

export type ForegroundPush = {
  title: string;
  body: string;
  albumId: number | null;
};

type PushListeners = {
  onOpenAlbum: (albumId: number) => void;
  onForegroundMessage: (push: ForegroundPush) => void;
};

export const subscribePush = (_listeners: PushListeners) => () => {};
