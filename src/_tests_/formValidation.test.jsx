import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import {
  validateRequired,
  validateEmail,
  validatePhone,
  validateMinLength,
  validateAge,
  validateCheckbox,
} from '../utils/formValidation.js';
import { AppProvider } from '../context/AppContext.jsx';
import { RegistrationPage } from '../pages/RegistrationPage.jsx';
import { fetchClinicMetadata } from '../services/api.js';

vi.mock('../services/api.js', () => ({
  fetchClinicMetadata: vi.fn().mockResolvedValue([]),
}));

describe('Form Validation Utilities', () => {
  it('validates required fields', () => {
    expect(validateRequired('', 'Full Name')).toBe('Full Name is required');
    expect(validateRequired('   ', 'Full Name')).toBe('Full Name is required');
    expect(validateRequired(null, 'Diagnosis')).toBe('Diagnosis is required');
    expect(validateRequired('Eleanor Vance', 'Full Name')).toBeNull();
  });

  it('validates email addresses', () => {
    expect(validateEmail('')).toBe('Email address is required');
    expect(validateEmail('invalid-email')).toMatch(/valid email address/i);
    expect(validateEmail('user@domain')).toMatch(/valid email address/i);
    expect(validateEmail('dr.aneez@meditrack.org')).toBeNull();
  });

  it('validates phone numbers with at least 10 digits', () => {
    expect(validatePhone('')).toBe('Phone number is required');
    expect(validatePhone('12345')).toBe('Phone number must contain at least 10 digits');
    expect(validatePhone('+1 (555) 234-5678')).toBeNull();
  });

  it('validates minimum string length', () => {
    expect(validateMinLength('ab', 3, 'Password')).toBe('Password must be at least 3 characters');
    expect(validateMinLength('  a ', 3, 'Notes')).toBe('Notes must be at least 3 characters');
    expect(validateMinLength('abc', 3, 'Notes')).toBeNull();
  });

  it('validates age bounds between 0 and 125', () => {
    expect(validateAge('')).toBe('Age is required');
    expect(validateAge(-5)).toBe('Please enter a valid age between 0 and 125');
    expect(validateAge(130)).toBe('Please enter a valid age between 0 and 125');
    expect(validateAge('abc')).toBe('Please enter a valid age between 0 and 125');
    expect(validateAge(42)).toBeNull();
  });

  it('validates required checkboxes', () => {
    expect(validateCheckbox(false, 'Consent is required')).toBe('Consent is required');
    expect(validateCheckbox(true, 'Consent is required')).toBeNull();
  });
});

describe('RegistrationPage Form Validation', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('blocks submission when patient name is only whitespace', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <MemoryRouter>
        <AppProvider>
          <RegistrationPage />
        </AppProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(fetchClinicMetadata).toHaveBeenCalled();
    });

    const nameInput = screen.getByPlaceholderText(/e\.g\. John Doe/i);
    const ageInput = screen.getByPlaceholderText(/e\.g\. 28/i);
    const form = nameInput.closest('form');

    fireEvent.change(nameInput, { target: { value: '   ' } });
    fireEvent.change(ageInput, { target: { value: '32' } });
    fireEvent.submit(form);

    expect(alertSpy).toHaveBeenCalledWith('Please enter patient full name');
  });
});
