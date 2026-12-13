import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext.jsx';
import { AppointmentsPage } from '../AppointmentsPage.jsx';

const renderAppointmentsPage = async () => {
  const utils = render(
    <MemoryRouter>
      <AppProvider>
        <AppointmentsPage />
      </AppProvider>
    </MemoryRouter>
  );
  await act(async () => {
    await Promise.resolve();
  });
  return utils;
};

describe('AppointmentsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('filters appointments by status button and consultation type', async () => {
    await renderAppointmentsPage();
    expect(screen.getByText('Sophia Martinez')).toBeInTheDocument();

    // Filter by Waiting status
    fireEvent.click(screen.getByRole('button', { name: 'Waiting' }));
    expect(screen.getByText('Robert Thornton')).toBeInTheDocument();
    expect(screen.getByText('James Wilson')).toBeInTheDocument();
    expect(screen.queryByText('Sophia Martinez')).not.toBeInTheDocument();

    // Combine with Tele-Consultation type filter
    fireEvent.change(screen.getByLabelText('Filter by consultation type'), {
      target: { value: 'Tele-Consultation' }
    });
    expect(screen.getByText('James Wilson')).toBeInTheDocument();
    expect(screen.queryByText('Robert Thornton')).not.toBeInTheDocument();

    // Reset filters restores all appointments
    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(screen.getByText('Sophia Martinez')).toBeInTheDocument();
    expect(screen.getByText('Robert Thornton')).toBeInTheDocument();
  });

  test('debounces search input and supports sorting', async () => {
    await renderAppointmentsPage();
    expect(screen.getByText('Sophia Martinez')).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Search appointments');
    fireEvent.change(searchInput, { target: { value: 'Dermatology' } });

    // Not yet filtered before 400ms
    expect(screen.getByText('Robert Thornton')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(400);
    });

    await waitFor(() => {
      expect(screen.queryByText('Robert Thornton')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Sophia Martinez')).toBeInTheDocument();

    // Clear search and test sorting by Patient A-Z
    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }));
    fireEvent.change(screen.getByLabelText('Sort appointments'), {
      target: { value: 'patient-asc' }
    });

    const rows = screen.getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('Amara Okafor');
  });

  test('updates appointment status via row status dropdown', async () => {
    await renderAppointmentsPage();
    expect(screen.getByText('Sophia Martinez')).toBeInTheDocument();

    const select = screen.getByLabelText('Change status for Sophia Martinez');
    fireEvent.change(select, { target: { value: 'Completed' } });

    expect(select.value).toBe('Completed');
  });
});
