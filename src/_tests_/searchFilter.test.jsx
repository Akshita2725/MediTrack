import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../context/AppContext.jsx';
import { PatientsPage } from '../pages/PatientsPage.jsx';
import { PrescriptionsListPage } from '../pages/PrescriptionsListPage.jsx';
import { fetchClinicMetadata } from '../services/api.js';

vi.mock('../services/api.js', () => ({
  fetchClinicMetadata: vi.fn().mockResolvedValue([]),
}));

async function renderWithProviders(ui) {
  render(
    <MemoryRouter>
      <AppProvider>{ui}</AppProvider>
    </MemoryRouter>
  );
  await waitFor(() => {
    expect(fetchClinicMetadata).toHaveBeenCalled();
  });
}

describe('Search Filter & Sort (PatientsPage & PrescriptionsListPage)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('filters patients by name, phone, or medical condition', async () => {
    await renderWithProviders(<PatientsPage />);

    const searchInput = screen.getByPlaceholderText(
      /Search patient by name, phone or medical condition/i
    );

    expect(screen.getByText('Eleanor Vance')).toBeInTheDocument();
    expect(screen.getByText('Robert Thornton')).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'eleanor' } });
    expect(screen.getByText('Eleanor Vance')).toBeInTheDocument();
    expect(screen.queryByText('Robert Thornton')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '889-3412' } });
    expect(screen.getByText('Robert Thornton')).toBeInTheDocument();
    expect(screen.queryByText('Eleanor Vance')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'Asthma' } });
    expect(screen.getByText('Lucas Campbell')).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'nonexistent-query-xyz' } });
    expect(screen.getByText(/No patients found matching your search/i)).toBeInTheDocument();
  });

  it('sorts patients by name and age', async () => {
    await renderWithProviders(<PatientsPage />);

    const sortSelect = screen.getByLabelText(/Sort patients/i);
    fireEvent.change(sortSelect, { target: { value: 'age-asc' } });

    const rows = screen.getAllByRole('row');
    // Row 0 is table header; Row 1 should be youngest patient (Lucas Campbell, 8 yrs)
    expect(rows[1]).toHaveTextContent('Lucas Campbell');

    fireEvent.change(sortSelect, { target: { value: 'age-desc' } });
    const descRows = screen.getAllByRole('row');
    // Oldest patient is James Wilson (62 yrs)
    expect(descRows[1]).toHaveTextContent('James Wilson');
  });

  it('filters and sorts prescriptions by patient, doctor, diagnosis, and date', async () => {
    await renderWithProviders(<PrescriptionsListPage />);

    const searchInput = screen.getByPlaceholderText(
      /Search by patient name, doctor, or diagnosis/i
    );

    fireEvent.change(searchInput, { target: { value: 'Rosacea' } });
    expect(screen.getByText('Sophia Martinez')).toBeInTheDocument();
    expect(screen.queryByText('Eleanor Vance')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'Elena Rostova' } });
    expect(screen.getByText('Robert Thornton')).toBeInTheDocument();
    expect(screen.queryByText('Sophia Martinez')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'unknown-rx-term' } });
    expect(screen.getByText(/No prescriptions found/i)).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '' } });
    const sortSelect = screen.getByLabelText(/Sort prescriptions/i);
    fireEvent.change(sortSelect, { target: { value: 'patient-asc' } });

    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('Eleanor Vance');
  });
});
