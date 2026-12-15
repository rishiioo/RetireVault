/** Money arithmetic unit tests — integer minor units, decimal-safe arithmetic */
import {
  minorToString,
  stringToMinor,
  addMinor,
  subtractMinor,
  multiplyMinor,
  divideMinor,
  validateMinor,
  formatBalance,
  parseMoneyInput,
} from '../src/utils/money.js';

describe('money.js', () => {
  describe('minorToString', () => {
    it('should convert minor units to currency string', () => {
      expect(minorToString(1234, 'USD')).toBe('USD:12.34');
      expect(minorToString(0, 'USD')).toBe('USD:0.00');
      expect(minorToString(-567, 'USD')).toBe('USD:-5.67');
    });
  });

  describe('stringToMinor', () => {
    it('should parse positive amount string', () => {
      expect(stringToMinor('12.34')).toBe(1234);
      expect(stringToMinor('0.00')).toBe(0);
    });

    it('should parse amount with currency prefix', () => {
      expect(stringToMinor('USD 12.34')).toBe(1234);
      expect(stringToMinor('12.34 USD')).toBe(1234);
    });

    it('should handle negative amounts', () => {
      expect(stringToMinor('-5.67')).toBe(-567);
    });

    it('should throw on invalid input', () => {
      expect(() => stringToMinor('abc')).toThrow();
    });
  });

  describe('addMinor', () => {
    it('should add two minor unit integers', () => {
      expect(addMinor(100, 200)).toBe(300);
    });

    it('should handle carry over decimal places', () => {
      expect(addMinor(150, 150)).toBe(300);
    });
  });

  describe('subtractMinor', () => {
    it('should subtract two minor unit integers', () => {
      expect(subtractMinor(300, 100)).toBe(200);
    });

    it('should handle negative result', () => {
      expect(subtractMinor(100, 300)).toBe(-200);
    });
  });

  describe('multiplyMinor', () => {
    it('should multiply minor units', () => {
      expect(multiplyMinor(100, 2)).toBe(200);
    });

    it('should handle rounding on multiplication', () => {
      expect(multiplyMinor(100, 3)).toBe(300);
    });
  });

  describe('validateMinor', () => {
    it('should accept valid non-negative integer', () => {
      expect(validateMinor(100)).toBe(100);
    });

    it('should reject negative numbers', () => {
      expect(() => validateMinor(-1)).toThrow();
    });

    it('should reject non-integers', () => {
      expect(() => validateMinor(1.5)).toThrow();
    });

    it('should reject strings', () => {
      expect(() => validateMinor('100')).toThrow();
    });
  });

  describe('formatBalance', () => {
    it('should format balance as currency string', () => {
      expect(formatBalance(1234, 'USD')).toBe('USD:12.34');
      expect(formatBalance(0, 'USD')).toBe('USD:0.00');
    });
  });

  describe('parseMoneyInput', () => {
    it('should parse number input', () => {
      expect(parseMoneyInput(1234)).toBe(1234);
    });

    it('should parse string amount', () => {
      expect(parseMoneyInput('12.34')).toBe(1234);
    });

    it('should parse "currency:amount" format', () => {
      expect(parseMoneyInput('USD:12.34')).toBe(1234);
    });

    it('should parse "currency amount" format', () => {
      expect(parseMoneyInput('USD 12.34')).toBe(1234);
    });
  });
});;
