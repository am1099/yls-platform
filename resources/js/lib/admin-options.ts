export const CURRENCIES = [
    { code: 'EUR', label: 'EUR - Euro', symbol: '€' },
    { code: 'GBP', label: 'GBP - British Pound', symbol: '£' },
    { code: 'USD', label: 'USD - US Dollar', symbol: '$' },
    { code: 'AED', label: 'AED - UAE Dirham', symbol: 'د.إ' },
    { code: 'SAR', label: 'SAR - Saudi Riyal', symbol: 'SAR' },
    { code: 'QAR', label: 'QAR - Qatari Riyal', symbol: 'ر.ق' },
    { code: 'KWD', label: 'KWD - Kuwaiti Dinar', symbol: 'د.ك' },
    { code: 'CHF', label: 'CHF - Swiss Franc', symbol: 'CHF' },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]['code'];

export function currencySymbol(code: string): string {
    return CURRENCIES.find((currency) => currency.code === code)?.symbol ?? code;
}
