export const formatCurrency = (amount, locale = 'en-US', currency = 'USD') => {
  const n = Number(amount) || 0;
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(n);
  } catch {
    // Fallback
    return `$${n.toFixed(2)}`;
  }
};
