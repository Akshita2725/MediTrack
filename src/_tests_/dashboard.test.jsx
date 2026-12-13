import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../context/AppContext.jsx';
import { DashboardPage } from '../pages/DashboardPage.jsx';
import { fetchClinicMetadata } from '../services/api.js';
import { INITIAL_DOCTORS, INITIAL_PATIENTS, INITIAL_APPOINTMENTS } from '../data/initialData.js';

vi.mock('../services/api.js', () => ({
  fetchClinicMetadata: vi.fn().mockResolvedValue([]),
}));

async function renderDashboard() {
  render(
    <MemoryRouter>
      <AppProvider>
        <DashboardPage />
      </AppProvider>
    </MemoryRouter>
  );
  await waitFor(() => {
    expect(fetchClinicMetadata).toHaveBeenCalled();
  });
}

describe('DashboardPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders clinic banner, quick actions, and summary stat cards', async () => {
    await renderDashboard();

    expect(screen.getByRole('heading', { name: /MediTrack Clinic Dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /\+ Book Appointment/i })).toHaveAttribute('href', '/book');
    expect(screen.getByRole('link', { name: /\+ New Patient/i })).toHaveAttribute('href', '/register');

    const activeCount = INITIAL_APPOINTMENTS.filter(
      (a) => a.status !== 'Completed' && a.status !== 'Cancelled'
    ).length;

    expect(screen.getByText('Total Doctors').nextElementSibling).toHaveTextContent(
      String(INITIAL_DOCTORS.length)
    );
    expect(screen.getByText('Total Patients').nextElementSibling).toHaveTextContent(
      String(INITIAL_PATIENTS.length)
    );
    expect(screen.getByText('Total Bookings').nextElementSibling).toHaveTextContent(
      String(INITIAL_APPOINTMENTS.length)
    );
    expect(screen.getByText('Waiting in Queue').nextElementSibling).toHaveTextContent(
      String(activeCount)
    );

    expect(screen.getByText(/Today's Patient Queue/i)).toBeInTheDocument();
  });

  it('renders active queue rows and removes an appointment when marked Complete', async () => {
    await renderDashboard();

    expect(screen.getByText('Eleanor Vance')).toBeInTheDocument();

    const initialActiveCount = INITIAL_APPOINTMENTS.filter(
      (a) => a.status !== 'Completed' && a.status !== 'Cancelled'
    ).length;

    const completeButtons = screen.getAllByRole('button', { name: /^Complete$/i });
    expect(completeButtons.length).toBeGreaterThan(0);

    fireEvent.click(completeButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Waiting in Queue').nextElementSibling).toHaveTextContent(
        String(initialActiveCount - 1)
      );
    });
  });

  it('renders quick navigation links for prescriptions, teleconsultation, and pharmacy', async () => {
    await renderDashboard();

    expect(screen.getByText('Write Prescription')).toBeInTheDocument();
    expect(screen.getByText('Teleconsultation')).toBeInTheDocument();
    expect(screen.getByText('Pharmacy Store')).toBeInTheDocument();
  });
});
