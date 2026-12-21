import type { CalendarDate } from '../../typings/components';

// `YYYY-MM-DD` strings sort like the days they name, so they are compared with
// `<` and `>`. Everything else happens in UTC, where every day has 24 hours.
export const FIRST_DAY: CalendarDate = '0001-01-01';
export const LAST_DAY: CalendarDate = '9999-12-31';

export function toUTC(date: CalendarDate) {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const utc = new Date(0);

  // Date.UTC would read a year below 100 as 19xx.
  utc.setUTCFullYear(year, month - 1, day);

  return utc;
}

const pad = (value: number, length: number) =>
  String(value).padStart(length, '0');

function format(year: number, month: number, day: number): CalendarDate {
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

function fromUTC(utc: Date): CalendarDate {
  const year = utc.getUTCFullYear();

  if (year < 1) return FIRST_DAY;
  if (year > 9999) return LAST_DAY;

  return format(year, utc.getUTCMonth() + 1, utc.getUTCDate());
}

/** The date itself, or `undefined` when it isn't a day that exists. */
export function validDate(date: CalendarDate | null | undefined) {
  return date &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    fromUTC(toUTC(date)) === date
    ? date
    : undefined;
}

/** The day it is for the user, not in UTC. */
export function getToday(): CalendarDate {
  const now = new Date();

  return format(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function clampDate(
  date: CalendarDate,
  min: CalendarDate,
  max: CalendarDate
) {
  if (date < min) return min;

  return date > max ? max : date;
}

export function addDays(date: CalendarDate, days: number): CalendarDate {
  const utc = toUTC(date);
  utc.setUTCDate(utc.getUTCDate() + days);

  return fromUTC(utc);
}

export const startOfMonth = (date: CalendarDate): CalendarDate =>
  `${date.slice(0, 7)}-01`;

/** Same day in another month, or the last one there: 31 January → 28 February. */
export function addMonths(date: CalendarDate, months: number): CalendarDate {
  const utc = toUTC(startOfMonth(date));
  utc.setUTCMonth(utc.getUTCMonth() + months);

  const first = fromUTC(utc);
  const day = Math.min(Number(date.slice(8)), daysInMonth(first));

  return `${first.slice(0, 7)}-${pad(day, 2)}`;
}

export function daysInMonth(date: CalendarDate) {
  const utc = toUTC(startOfMonth(date));
  utc.setUTCMonth(utc.getUTCMonth() + 1, 0);

  return utc.getUTCDate();
}

export const weekday = (date: CalendarDate) => toUTC(date).getUTCDay();
