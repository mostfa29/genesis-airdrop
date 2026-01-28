function getNum(value?: string | number) {
  const num = value || 0;
  return typeof num === 'string' ? Number(num) : num;
}



/**
 * Format USD value - ALWAYS shows dollar sign
 */
export function formatUSD(value: number): string {
  // Always return formatted string with $
  if (value === 0 || !value) {
    return '$0.00';
  }
  
  if (value < 0.01 && value > 0) {
    return '<$0.01';
  }
  
  if (value < 1000) {
    return `$${value.toFixed(2)}`;
  }
  
  // For large numbers, use K/M/B
  return `$${formatCompactNumber(value, 2)}`;
}

/**
 * Format large numbers with K/M/B suffix
 */
export function formatCompactNumber(num: number, decimals: number = 1): string {
  if (!num || num < 1000) {
    return (num || 0).toFixed(decimals);
  }
  
  const units = ['', 'K', 'M', 'B', 'T'];
  const order = Math.floor(Math.log10(num) / 3);
  const unitName = units[order];
  const scaled = num / Math.pow(1000, order);
  
  return `${scaled.toFixed(decimals)}${unitName}`;
}

export const digitalFormat = {
  integer(value?: string | number) {
    return new Intl.NumberFormat('en-US', {
      style: 'decimal',
      maximumFractionDigits: 0,
    }).format(getNum(value));
  },
  decimal(value?: string | number, fractionDigits?: number) {
    return new Intl.NumberFormat('en-US', {
      style: 'decimal',
      maximumFractionDigits: fractionDigits,
    }).format(getNum(value));
  },
  significant(value?: string | number, significantDigits?: number) {
    return new Intl.NumberFormat('en-US', {
      style: 'decimal',
      useGrouping: false,
      maximumSignificantDigits: significantDigits,
    }).format(getNum(value));
  },
  currency(value?: string | number) {
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }).format(getNum(value));
  },
  percent(value?: string | number) {
    return new Intl.NumberFormat('en-US', {
      style: 'percent',
    }).format(getNum(value));
  },
};
