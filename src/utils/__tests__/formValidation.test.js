import {
  validateRequired,
  validateEmail,
  validatePhone,
  validateMinLength,
  validateAge,
  validateCheckbox
} from '../formValidation.js';

describe('formValidation utilities', () => {
  describe('validateRequired', () => {
    test('returns error for empty, whitespace, null, or undefined values', () => {
      expect(validateRequired('', 'Name')).toBe('Name is required');
      expect(validateRequired('   ', 'Name')).toBe('Name is required');
      expect(validateRequired(null, 'Name')).toBe('Name is required');
      expect(validateRequired(undefined)).toBe('This field is required');
    });

    test('returns null for non-empty values', () => {
      expect(validateRequired('Eleanor Vance', 'Name')).toBeNull();
      expect(validateRequired(0, 'Count')).toBeNull();
    });
  });

  describe('validateEmail', () => {
    test('returns error for empty or malformed emails', () => {
      expect(validateEmail('')).toBe('Email address is required');
      expect(validateEmail('not-an-email')).toMatch(/valid email address/i);
      expect(validateEmail('user@domain')).toMatch(/valid email address/i);
    });

    test('returns null for valid email addresses', () => {
      expect(validateEmail('doctor@meditrack.org')).toBeNull();
      expect(validateEmail('  patient.name@gmail.com  ')).toBeNull();
    });
  });

  describe('validatePhone', () => {
    test('returns error when empty or fewer than 10 digits', () => {
      expect(validatePhone('')).toBe('Phone number is required');
      expect(validatePhone('123-456')).toBe('Phone number must contain at least 10 digits');
    });

    test('returns null when at least 10 digits are provided', () => {
      expect(validatePhone('+1 (555) 234-5678')).toBeNull();
      expect(validatePhone('9876543210')).toBeNull();
    });
  });

  describe('validateMinLength', () => {
    test('validates trimmed string length against minimum', () => {
      expect(validateMinLength('ab', 3, 'Diagnosis')).toBe('Diagnosis must be at least 3 characters');
      expect(validateMinLength('  a ', 3, 'Diagnosis')).toBe('Diagnosis must be at least 3 characters');
      expect(validateMinLength('Asthma', 3, 'Diagnosis')).toBeNull();
    });
  });

  describe('validateAge', () => {
    test('rejects missing, negative, non-numeric, or >125 ages', () => {
      expect(validateAge('')).toBe('Age is required');
      expect(validateAge(null)).toBe('Age is required');
      expect(validateAge(-1)).toMatch(/between 0 and 125/i);
      expect(validateAge(130)).toMatch(/between 0 and 125/i);
      expect(validateAge('abc')).toMatch(/between 0 and 125/i);
    });

    test('accepts valid ages including boundaries 0 and 125', () => {
      expect(validateAge(0)).toBeNull();
      expect(validateAge(45)).toBeNull();
      expect(validateAge(125)).toBeNull();
    });
  });

  describe('validateCheckbox', () => {
    test('returns custom or default message when unchecked and null when checked', () => {
      expect(validateCheckbox(false)).toBe('You must accept the terms');
      expect(validateCheckbox(false, 'Consent required')).toBe('Consent required');
      expect(validateCheckbox(true)).toBeNull();
    });
  });
});
