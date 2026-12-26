const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

// 不足两位的补零：9 → 09
function pad(value: number) {
  return String(value).padStart(2, '0');
}

// 12-23 09:42
export function formatDateTime(timestamp: number) {
  const date = new Date(timestamp);
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// 今天 09:42、昨天 17:05，更早的显示成 12-21 10:20
export function formatRelative(timestamp: number) {
  const time = formatDateTime(timestamp).slice(6);
  const day = new Date(timestamp).toDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (day === new Date().toDateString()) return `今天 ${time}`;
  if (day === yesterday.toDateString()) return `昨天 ${time}`;
  return formatDateTime(timestamp);
}

// 12 月 23 日
export function formatToday() {
  const today = new Date();
  return `${today.getMonth() + 1} 月 ${today.getDate()} 日`;
}

// 周三。不传日期就是今天
export function formatWeekday(date = new Date()) {
  return `周${WEEKDAYS[date.getDay()]}`;
}
