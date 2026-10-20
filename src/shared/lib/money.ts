const NBSP = '\u00a0';

/**
 * Formats a CHF amount (VAT included) the way Swiss shops write it:
 * `CHF 24.90`, `CHF 1'249.00`. Display only — never use it for arithmetic.
 */
export function formatChf(amount: number): string {
  const [whole = '0', cents = '00'] = Math.abs(amount).toFixed(2).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  const sign = amount < 0 && Number(whole + cents) !== 0 ? '-' : '';
  return `${sign}CHF${NBSP}${grouped}.${cents}`;
}

/** `24.90`, `1'249.00`: an amount in a column already labelled in CHF. Display only. */
export function formatChfAmount(amount: number): string {
  return formatChf(amount).replace(`CHF${NBSP}`, '');
}
