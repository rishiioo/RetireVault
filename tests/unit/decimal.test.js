/** Decimal arithmetic unit tests — uses decimal.js for precise decimal operations */
import {
  parseDecimal,
  decimalAdd,
  decimalSubtract,
  decimalMultiply,
  decimalDivide,
  roundDecimal,
  intDivide,
  compareDecimal,
  isDecimalZero,
  isDecimalPositive,
  isDecimalNonNegative,
  formatDecimal,
  parseQuantity,
  SCALE,
} from '../src/utils/decimal.js';

describe('decimal.js', () => {
  describe('parseDecimal', () => {
    it('should parse valid decimal strings', () => {
      expect(parseDecimal('12.34')).toBeInstanceOf(require('decimal.js').default);
      expect(parseDecimal(12.34)).toBeInstanceOf(require('decimal.js').default);
    });

    it('should throw on non-finite values', () => {
      expect(() => parseDecimal(NaN)).toThrow();
    });
  });

  describe('decimalAdd', () => {
    it('should add two decimals correctly', () => {
      expect(decimalAdd('1.5', '2.5').toString()).toBe('4.0');
    });

    it('should handle carry correctly', () => {
      expect(decimalAdd('0.1', '0.2').toString()).toBe('0.3'); // 0.1 + 0.2 = 0.3 in decimal
    });
  });

  describe('decimalSubtract', () => {
    it('should subtract two decimals correctly', () => {
      expect(decimalSubtract('5.5', '2.3').toString()).toBe('3.2');
    });
  });

  describe('decimalMultiply', () => {
    it('should multiply two decimals correctly', () => {
      expect(decimalMultiply('2.5', '2').toString()).toBe('5.0');
    });
  });

  describe('decimalDivide', () => {
    it('should divide two decimals correctly', () => {
      expect(decimalDivide('10', '2').toString()).toBe('5.0');
    });

    it('should throw on division by zero', () => {
      expect(() => decimalDivide('10', '0')).toThrow();
    });
  });

  describe('roundDecimal', () => {
    it('should round using ROUND_HALF_UP', () => {
      expect(roundDecimal('1.5').toString()).toBe('2');
      expect(roundDecimal('2.5').toString()).toBe('3'); // half-up rounds up
    });
  });

  describe('intDivide', () => {
    it('should divide and round to integer', () => {
      expect(intDivide('10', '3').toString()).toBe('3'); // 3.333... rounds to 3
    });
  });

  describe('compareDecimal', () => {
    it('should compare decimals', () => {
      expect(compareDecimal('1.0', '2.0')).toBe(-1);
      expect(compareDecimal('2.0', '1.0')).toBe(1);
      expect(compareDecimal('1.0', '1.0')).toBe(0);
    });
  });

  describe('isDecimalZero', () => {
    it('should detect zero', () => {
      expect(isDecimalZero('0.0')).toBe(true);
      expect(isDecimalZero('0')).toBe(true);
      expect(isDecimalZero('1.0')).toBe(false);
    });
  });

  describe('isDecimalPositive', () => {
    it('should detect positive values', () => {
      expect(isDecimalPositive('1.0')).toBe(true);
      expect(isDecimalPositive('-1.0')).toBe(false);
      expect(isDecimalZero('0.0')).toBe(false);
    });
  });

  describe('isDecimalNonNegative', () => {
    it('should detect non-negative values', () => {
      expect(isDecimalNonNegative('0.0')).toBe(true);
      expect(isDecimalNonNegative('1.0')).toBe(true);
      expect(isDecimalNonNegative('-1.0')).toBe(false);
    });
  });

  describe('formatDecimal', () => {
    it('should format decimal to string', () => {
      expect(formatDecimal('12.34', 2)).toBe('12.34');
    });
  });

  describe('SCALE', () => {
    it('should have defined scale constants', () => {
      expect(SCALE.CURRENCY).toBe(2);
      expect(SCALE.QUANTITY).toBe(8);
      expect(SCALE.PRICE).toBe(10);
    });
  });
});
