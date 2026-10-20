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

/** `lundi`, `Montag`: in "vs lundi dernier". */
export function formatWeekday(isoDate: string, locale: string): string {
  return format(isoDate, locale, { weekday: 'long' });
}
