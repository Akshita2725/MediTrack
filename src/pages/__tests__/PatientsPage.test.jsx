import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext.jsx';
import { PatientsPage } from '../PatientsPage.jsx';

const renderPatientsPage = async () => {
  const utils = render(
    <MemoryRouter>
      <AppProvider>
        <PatientsPage />
      </AppProvider>
    </MemoryRouter>
  );
  await act(async () => {
    await Promise.resolve();
  });
  return utils;
};

describe('PatientsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('renders patients list and displays medical conditions', async () => {
    await renderPatientsPage();

    expect(screen.getByText('Eleanor Vance')).toBeInTheDocument();
    expect(screen.getByText('Robert Thornton')).toBeInTheDocument();
    expect(screen.getByText(/Hypertension, Mild Arrhythmia/i)).toBeInTheDocument();
  });

  test('debounces search input by 400ms before filtering patients', async () => {
    await renderPatientsPage();

    const searchInput = screen.getByLabelText('Search patients');
    fireEvent.change(searchInput, { target: { value: 'Sophia' } });

    // Before debounce delay elapses, other patients remain visible
    expect(screen.getByText('Eleanor Vance')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(400);
    });

    await waitFor(() => {
      expect(screen.queryByText('Eleanor Vance')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Sophia Martinez')).toBeInTheDocument();
  });

  test('filters by blood group and gender, and resets all filters', async () => {
    await renderPatientsPage();

    fireEvent.change(screen.getByLabelText('Filter by blood group'), {
      target: { value: 'A+' }
    });
    fireEvent.change(screen.getByLabelText('Filter by gender'), {
      target: { value: 'Female' }
    });

    expect(screen.getByText('Eleanor Vance')).toBeInTheDocument();
    expect(screen.queryByText('Lucas Campbell')).not.toBeInTheDocument();
    expect(screen.queryByText('Robert Thornton')).not.toBeInTheDocument();

    const resetBtn = screen.getByRole('button', { name: /reset/i });
    fireEvent.click(resetBtn);

    expect(screen.getByText('Robert Thornton')).toBeInTheDocument();
    expect(screen.getByText('Lucas Campbell')).toBeInTheDocument();
  });

  test('sorts patients by age ascending and shows empty state when no match', async () => {
    await renderPatientsPage();

    fireEvent.change(screen.getByLabelText('Sort patients'), {
      target: { value: 'age-asc' }
    });

    const rows = screen.getAllByRole('row').slice(1); // skip thead row
    expect(rows[0]).toHaveTextContent('Lucas Campbell'); // 8 yrs

    fireEvent.change(screen.getByLabelText('Search patients'), {
      target: { value: 'NonExistentPatientXYZ' }
    });

    act(() => {
      jest.advanceTimersByTime(400);
    });

    expect(await screen.findByText(/no patients found/i)).toBeInTheDocument();
  });
});
