/** 포트폴리오 화면 숫자·날짜 표기. Hermes의 Intl 지원 차이를 피하려고 직접 만든다. */

export const formatWon = (value: number) => `₩${Math.abs(value).toLocaleString('ko-KR')}`;

const trimDecimal = (value: number) => {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
};

/** 축 눈금: ₩0, ₩50만, ₩1.2억 */
export const formatCompactWon = (value: number) => {
  if (value === 0) return '₩0';
  if (value >= 100_000_000) return `₩${trimDecimal(value / 100_000_000)}억`;
  if (value >= 10_000) return `₩${trimDecimal(value / 10_000)}만`;
  return `₩${value.toLocaleString('ko-KR')}`;
};

/** 2026-11 → 11월 */
export const formatMonth = (month: string) => {
  const match = month.match(/^(\d{4})-(\d{2})$/);
  return match ? `${Number(match[2])}월` : month;
};

/** 평가 기준 시각을 한국시간 "12월 6일 23:30"으로 */
export const formatAsOfKst = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${kst.getUTCMonth() + 1}월 ${kst.getUTCDate()}일 ${pad(kst.getUTCHours())}:${pad(kst.getUTCMinutes())}`;
};
