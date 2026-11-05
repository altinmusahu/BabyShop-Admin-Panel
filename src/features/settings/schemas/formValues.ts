/** The API's numbers as the text a field starts with. */

/** `300` → `300.00`, `null` → empty: a CHF amount in a text field (display only). */
export const amountText = (amount: number | null): string =>
  amount === null ? '' : amount.toFixed(2);

/** `0.6` → `0.6`, `8.1` → `8.1`: a decimal as typed. */
export const numberText = (value: number | null): string => (value === null ? '' : String(value));
