const SHOP_TIME_ZONE = 'Europe/Zurich';

const format = (isoDate: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(`${locale}-CH`, { timeZone: SHOP_TIME_ZONE, ...options }).format(
    new Date(isoDate),
  );

/** `2027-02-14` or a timestamp → `14.02.2027` (Swiss shop time, regional format of the locale). */
export function formatDate(isoDate: string, locale: string): string {
  return format(isoDate, locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** `19.10` — in lists where the year is obvious. */
export function formatDayMonth(isoDate: string, locale: string): string {
  return format(isoDate, locale, { day: '2-digit', month: '2-digit' });
}

/** `21:14` */
export function formatTime(isoDate: string, locale: string): string {
  return format(isoDate, locale, { hour: '2-digit', minute: '2-digit', hour12: false });
}

/** `lundi 19 octobre` (`Montag, 19. Oktober`…). */
export function formatWeekdayDate(isoDate: string, locale: string): string {
  return format(isoDate, locale, { weekday: 'long', day: 'numeric', month: 'long' });
}

/** `mar`, `Di.`: the short weekday under a chart bar. */
export function formatShortWeekday(isoDate: string, locale: string): string {
  return format(isoDate, locale, { weekday: 'short' }).replace(/\.$/, '');
}

/** First letter upper case, for dates that start a line ("Lundi 19 octobre"). */
export function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

/** The API's `2027-02-14` → `14.02.2027`, without any time-zone shift. */
export function toSwissDate(isoDay: string): string {
  const [year = '', month = '', day = ''] = isoDay.slice(0, 10).split('-');
  return `${day}.${month}.${year}`;
}

/** Today in the shop's time zone, as the API's `2026-10-24` (not the UTC date, wrong after 22:00). */
export function shopToday(): string {
  // en-CA writes dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: SHOP_TIME_ZONE }).format(new Date());
}

/** A timestamp → its day in the shop's time zone, `2026-11-01` (for date inputs). */
export function shopDay(isoDate: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: SHOP_TIME_ZONE }).format(new Date(isoDate));
}

/** First and last day of the shop's current month: `{ start: '2026-10-01', end: '2026-10-31' }`. */
export function shopMonth(): { start: string; end: string } {
  const [year = 0, month = 0] = shopToday().split('-').map(Number);
  // Day 0 of the next month is the last day of this one.
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const prefix = shopToday().slice(0, 8);
  return { start: `${prefix}01`, end: `${prefix}${String(lastDay)}` };
}

/** `lundi`, `Montag`: in "vs lundi dernier". */
export function formatWeekday(isoDate: string, locale: string): string {
  return format(isoDate, locale, { weekday: 'long' });
}

const DAY_MS = 86_400_000;
const dayNumber = (isoDate: string) => Math.round(Date.parse(shopDay(isoDate)) / DAY_MS);

/** `Aujourd’hui`, `Hier`, `Il y a 3 jours` (Swiss shop days, in the interface language). */
export function formatRelativeDay(isoDate: string, locale: string, now = new Date()): string {
  const days = dayNumber(isoDate) - dayNumber(now.toISOString());
  return capitalize(new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(days, 'day'));
}
