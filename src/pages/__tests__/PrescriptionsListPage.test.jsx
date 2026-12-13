import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext.jsx';
import { PrescriptionsListPage } from '../PrescriptionsListPage.jsx';

describe('PrescriptionsListPage', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('renders prescriptions and supports debounced search, doctor filter, and sorting', async () => {
    render(
      <MemoryRouter>
        <AppProvider>
          <PrescriptionsListPage />
        </AppProvider>
      </MemoryRouter>
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('rx-201')).toBeInTheDocument();
    expect(screen.getByText('rx-202')).toBeInTheDocument();
    expect(screen.getByText('rx-203')).toBeInTheDocument();

    // Filter by doctor
    fireEvent.change(screen.getByLabelText('Filter by prescribing doctor'), {
      target: { value: 'Dr. Elena Rostova' }
    });
    expect(screen.getByText('rx-202')).toBeInTheDocument();
    expect(screen.queryByText('rx-201')).not.toBeInTheDocument();

    // Reset filter
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('rx-201')).toBeInTheDocument();

    // Debounced search by medicine name
    fireEvent.change(screen.getByLabelText('Search prescriptions'), {
      target: { value: 'Ivermectin' }
    });
    expect(screen.getByText('rx-201')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(400);
    });

    await waitFor(() => {
      expect(screen.queryByText('rx-201')).not.toBeInTheDocument();
    });
    expect(screen.getByText('rx-203')).toBeInTheDocument();

    // Reset and sort by Patient A-Z
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    fireEvent.change(screen.getByLabelText('Sort prescriptions'), {
      target: { value: 'patient-asc' }
    });
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('Eleanor Vance');
  });
});
