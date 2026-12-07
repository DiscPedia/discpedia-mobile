/**
 * 색 토큰의 JS 값 (src/global.css @theme와 같은 값).
 * className을 쓸 수 없는 곳(SVG 아이콘, Switch, 차트)에서만 쓴다.
 */
export const colors = {
  brand: '#ED732E',
  brandInk: '#B7431D',
  info: '#2B5FFF',
  star: '#FBBF24',
  page: '#F5F5F5',
  ink: '#111827',
  muted: '#6B7280',
  faint: '#D1D5DB',
  danger: '#EF4444',
  white: '#FFFFFF',
} as const;
