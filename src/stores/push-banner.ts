import { create } from 'zustand';

import type { ForegroundPush } from '@/lib/push';

type PushBannerState = {
  /** 지금 보여줄 배너. 없으면 null */
  current: (ForegroundPush & { key: number }) | null;
  show: (push: ForegroundPush) => void;
  hide: () => void;
};

/** 앱을 보고 있을 때 온 푸시를 화면 위 배너로 보여주기 위한 상태. 새 푸시가 오면 이전 배너를 바꾼다. */
export const usePushBannerStore = create<PushBannerState>((set) => ({
  current: null,
  show: (push) => set({ current: { ...push, key: Date.now() } }),
  hide: () => set({ current: null }),
}));
