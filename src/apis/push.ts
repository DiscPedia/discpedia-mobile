import { call } from './auth/ApiService';
import { unwrapData } from './apiResponse';

export type PushDevice = {
  deviceId: number;
  installationId: string;
  platform: 'FCM';
  active: boolean;
  updatedAt: string;
};

export type RegisterPushDeviceRequest = {
  /** 앱이 설치별로 만들어 보관하는 UUID */
  installationId: string;
  /** Android·iOS 모두 FCM */
  platform: 'FCM';
  /** Firebase SDK가 준 FCM 등록 토큰 */
  token: string;
  appVersion?: string;
};

/** POST /api/v1/me/push-devices — 기기 등록·토큰 갱신 (같은 installationId면 갱신) */
export const registerPushDevice = async (body: RegisterPushDeviceRequest): Promise<PushDevice> => {
  const res = await call('/api/v1/me/push-devices', 'POST', body);
  return unwrapData<PushDevice>(res);
};

/** DELETE /api/v1/me/push-devices/{deviceId} — 로그아웃·알림 권한 철회 시 기기 해제 */
export const deletePushDevice = async (deviceId: number): Promise<void> => {
  await call(`/api/v1/me/push-devices/${deviceId}`, 'DELETE');
};
