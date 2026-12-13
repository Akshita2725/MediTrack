import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext.jsx';
import { BookingPage } from '../BookingPage.jsx';
import { BookingSuccessPage } from '../BookingSuccessPage.jsx';
import { RegistrationPage } from '../RegistrationPage.jsx';
import { PatientProfilePage } from '../PatientProfilePage.jsx';

describe('Booking & Patient Registration Flows', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('RegistrationPage registers a new patient and navigates to their profile', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/register']}>
        <AppProvider>
          <Routes>
            <Route path="/register" element={<RegistrationPage />} />
            <Route path="/patient/:id" element={<PatientProfilePage />} />
          </Routes>
        </AppProvider>
      </MemoryRouter>
    );
    await act(async () => {
      await Promise.resolve();
    });

    await user.type(screen.getByPlaceholderText('e.g. John Doe'), 'Clara Oswald');
    await user.type(screen.getByPlaceholderText('e.g. 28'), '31');
    await user.selectOptions(screen.getByDisplayValue('Male'), 'Female');
    await user.selectOptions(screen.getByDisplayValue('O+'), 'AB+');
    await user.type(screen.getByPlaceholderText('e.g. +1 (555) 234-5678'), '5551234567');
    await user.type(screen.getByPlaceholderText('e.g. john@example.com'), 'clara@example.com');
    await user.type(
      screen.getByPlaceholderText(/Penicillin, Peanuts/i),
      'Dust'
    );
    await user.type(
      screen.getByPlaceholderText(/Mild asthma, hypertension/i),
      'Seasonal allergy'
    );

    await user.click(screen.getByRole('button', { name: /complete registration/i }));

    expect(await screen.findByRole('heading', { name: 'Clara Oswald' })).toBeInTheDocument();
    expect(screen.getByText(/31 Years Old/i)).toBeInTheDocument();
    expect(screen.getByText('AB+')).toBeInTheDocument();
    expect(screen.getByText('Dust')).toBeInTheDocument();
  });

  test('BookingPage creates an appointment and renders BookingSuccessPage with queue token', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/book']}>
        <AppProvider>
          <Routes>
            <Route path="/book" element={<BookingPage />} />
            <Route path="/book/success" element={<BookingSuccessPage />} />
          </Routes>
        </AppProvider>
      </MemoryRouter>
    );
    await act(async () => {
      await Promise.resolve();
    });

    const patientInput = screen.getByPlaceholderText('Enter full name');
    await user.clear(patientInput);
    await user.type(patientInput, 'Sophia Martinez');

    await user.selectOptions(screen.getByDisplayValue('10:00 AM'), '02:00 PM');
    await user.click(screen.getByLabelText(/Video \/ Online/i));
    await user.type(
      screen.getByPlaceholderText(/Mild fever, persistent cough/i),
      'Follow-up skin rash review'
    );

    await user.click(screen.getByRole('button', { name: /confirm & book appointment/i }));

    await waitFor(() => {
      expect(screen.getByText('Appointment Confirmed!')).toBeInTheDocument();
    });
    expect(screen.getByText('Sophia Martinez')).toBeInTheDocument();
    expect(screen.getByText('Video')).toBeInTheDocument();
    expect(screen.getByText('Follow-up skin rash review')).toBeInTheDocument();
    expect(screen.getByText(/#10/)).toBeInTheDocument();
  });
});
