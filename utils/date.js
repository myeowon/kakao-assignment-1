/**
 * Date 객체를 'YYYY-MM-DD' 문자열로 변환한다.
 */
export function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 'YYYY-MM-DD' 문자열을 '2026년 6월 1일 (월)' 형식으로 변환한다.
 */
export function formatDisplayDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${y}년 ${m}월 ${d}일 (${days[date.getDay()]})`;
}

/**
 * 주어진 날짜가 속한 주의 월요일을 'YYYY-MM-DD'로 반환한다.
 * (getDay: 0=일, 1=월 ... 6=토 → Mon=0 기준으로 변환)
 */
export function getMondayOfWeek(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const offset = (date.getDay() + 6) % 7; // 월요일까지의 거리
  date.setDate(date.getDate() - offset);
  return toDateString(date);
}

/**
 * 주어진 월요일 날짜를 기준으로 해당 주 7일치(Mon-Sun) 날짜 문자열 배열을 반환한다.
 */
export function getWeekDates(mondayStr) {
  const [y, m, d] = mondayStr.split('-').map(Number);
  const monday = new Date(y, m - 1, d);
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return toDateString(date);
  });
}

/**
 * 주간 뷰 헤더에 표시할 날짜 범위 문자열을 반환한다.
 * 같은 달이면 끝 일만, 다른 달이면 월까지, 다른 해면 연도까지 표기한다.
 */
export function formatWeekRange(mondayStr) {
  const dates = getWeekDates(mondayStr);
  const [fy, fm, fd] = dates[0].split('-').map(Number);
  const [ly, lm, ld] = dates[6].split('-').map(Number);

  if (fy === ly && fm === lm) return `${fy}년 ${fm}월 ${fd}일 - ${ld}일`;
  if (fy === ly)              return `${fy}년 ${fm}월 ${fd}일 - ${lm}월 ${ld}일`;
  return `${fy}년 ${fm}월 ${fd}일 - ${ly}년 ${lm}월 ${ld}일`;
}
