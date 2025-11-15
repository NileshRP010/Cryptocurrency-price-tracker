import { formatCurrency, formatLargeNumber, formatPercentage } from '../formatters';

describe('formatters', () => {
  describe('formatCurrency', () => {
    it('should format USD correctly', () => {
      expect(formatCurrency(1234.56, 'usd')).toBe('$1,234.56');
    });

    it('should format EUR correctly', () => {
      expect(formatCurrency(1234.56, 'eur')).toBe('€1,234.56');
    });

    it('should format INR correctly', () => {
      expect(formatCurrency(1234.56, 'inr')).toBe('₹1,234.56');
    });
  });

  describe('formatLargeNumber', () => {
    it('should format trillions', () => {
      expect(formatLargeNumber(1500000000000)).toBe('1.50T');
    });

    it('should format billions', () => {
      expect(formatLargeNumber(2500000000)).toBe('2.50B');
    });

    it('should format millions', () => {
      expect(formatLargeNumber(3500000)).toBe('3.50M');
    });

    it('should format thousands', () => {
      expect(formatLargeNumber(4500)).toBe('4.50K');
    });

    it('should format small numbers', () => {
      expect(formatLargeNumber(123)).toBe('123.00');
    });
  });

  describe('formatPercentage', () => {
    it('should format positive percentages', () => {
      expect(formatPercentage(5.67)).toBe('+5.67%');
    });

    it('should format negative percentages', () => {
      expect(formatPercentage(-3.45)).toBe('-3.45%');
    });

    it('should format zero', () => {
      expect(formatPercentage(0)).toBe('0.00%');
    });
  });
});
