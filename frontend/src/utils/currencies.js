export const currencies = [
  { code: 'USD', symbol: '$', name: 'US Dollar', flag: '🇺🇸', country: 'US' },
  { code: 'EUR', symbol: '€', name: 'Euro', flag: '🇪🇺', country: 'EU' },
  { code: 'GBP', symbol: '£', name: 'British Pound', flag: '🇬🇧', country: 'GB' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳', country: 'IN' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', flag: '🇯🇵', country: 'JP' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺', country: 'AU' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', flag: '🇨🇦', country: 'CA' },
];

export const getCurrencyByCountry = (country) => {
  const currency = currencies.find(c => c.country === country);
  return currency || currencies[0];
};

export const formatCurrency = (amount, currencyCode) => {
  const currency = currencies.find(c => c.code === currencyCode) || currencies[0];
  return `${currency.symbol}${amount.toFixed(2)}`;
};
