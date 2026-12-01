/**
 * 푸시 데이터에서 열 음반을 찾는다. `albumId`를 먼저 보고, 없으면 `deepLink`
 * (예: discpedia://albums/393132321)에서 꺼낸다. 둘 다 없으면 null.
 */
export const albumIdFromPushData = (data: Record<string, unknown> | undefined): number | null => {
  if (!data) return null;

  const albumId = Number(data.albumId);
  if (Number.isSafeInteger(albumId) && albumId > 0) return albumId;

  return typeof data.deepLink === 'string' ? albumIdFromPath(data.deepLink) : null;
};

/** `albums/{id}` 경로(딥링크 포함)에서 음반 id를 꺼낸다. 앱의 상세 화면은 `/detail/[id]`다. */
export const albumIdFromPath = (path: string): number | null => {
  const match = path.match(/(?:^|\/)albums\/(\d+)(?:[/?#]|$)/);
  if (!match) return null;

  const id = Number(match[1]);
  return Number.isSafeInteger(id) ? id : null;
};
