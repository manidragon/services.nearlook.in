import { Organization } from './types';

/**
 * Universal Currency Formatter for Multi-Tenant Global Service Business CRM.
 * Adapts automatically to activeOrganization.currency ('INR', 'USD', 'EUR', 'GBP', 'AED')
 * and activeOrganization.currencySymbol ('₹', '$', '€', '£', 'AED').
 */
export function formatCurrency(amount: number = 0, org?: Organization | Partial<Organization> | null): string {
  const symbol = org?.currencySymbol || '₹';
  const currencyCode = org?.currency || 'INR';

  try {
    const locale = currencyCode === 'INR' ? 'en-IN' : 'en-US';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: 0
    }).format(amount || 0);
  } catch {
    return `${symbol}${(amount || 0).toLocaleString()}`;
  }
}

/**
 * Compact currency symbol getter with safe fallback.
 */
export function getCurrencySymbol(org?: Organization | Partial<Organization> | null): string {
  return org?.currencySymbol || '₹';
}
