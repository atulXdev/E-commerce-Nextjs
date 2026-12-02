export const STORE_TIMEZONE = "Asia/Kolkata";

const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface RevenueDateRanges {
  todayStart: Date;
  now: Date;
  yesterdayStart: Date;
  yesterdayEnd: Date;
  thisWeekStart: Date;
  lastWeekStart: Date;
  lastWeekEnd: Date;
  monthStart: Date;
}

export function getRevenueDateRanges(referenceDate = new Date()): RevenueDateRanges {
  const istNow = new Date(referenceDate.getTime() + IST_OFFSET_MS);

  const year = istNow.getUTCFullYear();
  const month = istNow.getUTCMonth();
  const date = istNow.getUTCDate();
  const dayOfWeek = istNow.getUTCDay(); // 0 = Sun, 1 = Mon, ...

  const istTodayMidnightUtc = Date.UTC(year, month, date) - IST_OFFSET_MS;
  const todayStart = new Date(istTodayMidnightUtc);
  const yesterdayStart = new Date(istTodayMidnightUtc - DAY_MS);
  const yesterdayEnd = todayStart;

  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const thisWeekStart = new Date(istTodayMidnightUtc - daysSinceMonday * DAY_MS);
  const lastWeekStart = new Date(thisWeekStart.getTime() - 7 * DAY_MS);
  const lastWeekEnd = thisWeekStart;

  const monthStart = new Date(Date.UTC(year, month, 1) - IST_OFFSET_MS);

  return {
    todayStart,
    now: referenceDate,
    yesterdayStart,
    yesterdayEnd,
    thisWeekStart,
    lastWeekStart,
    lastWeekEnd,
    monthStart,
  };
}
