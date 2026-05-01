/**
 * Currency: Czech koruna (CZK / Kč). All amounts in this app are integers,
 * matching how prices are typically displayed on Czech menus (no haléř).
 */

export const CURRENCY_CODE = 'CZK' as const;
export const CURRENCY_SYMBOL = 'Kč' as const;

/** Flat price for a single shisha bowl. */
export const SHISHA_PRICE_CZK = 250;

/** "120 Kč", "60 Kč", etc. */
export function formatCzk(amount: number): string {
  return `${Math.round(amount)} ${CURRENCY_SYMBOL}`;
}
