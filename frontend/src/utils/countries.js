import { parsePhoneNumber } from 'libphonenumber-js';

export const detectCountryFromPhone = (phoneNumber) => {
  try {
    const parsed = parsePhoneNumber(phoneNumber);
    return parsed ? parsed.country : 'US';
  } catch {
    return 'US';
  }
};

export const getPaymentMethods = (country) => {
  const methods = ['cash', 'card'];
  if (country === 'IN') {
    methods.push('upi');
  }
  return methods;
};
