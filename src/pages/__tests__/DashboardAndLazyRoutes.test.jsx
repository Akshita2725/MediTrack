import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext.jsx';
import { DashboardPage } from '../DashboardPage.jsx';
import App from '../../App.jsx';

describe('DashboardPage and App Lazy Routes', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('DashboardPage renders metrics and completes an active queue appointment', async () => {
    render(
      <MemoryRouter>
        <AppProvider>
          <DashboardPage />
        </AppProvider>
      </MemoryRouter>
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('MediTrack Clinic Dashboard')).toBeInTheDocument();
    expect(screen.getByText("Today's Patient Queue (8)")).toBeInTheDocument();

    const completeButtons = screen.getAllByRole('button', { name: 'Complete' });
    fireEvent.click(completeButtons[0]);

    expect(screen.getByText("Today's Patient Queue (7)")).toBeInTheDocument();
  });

  test('App renders dashboard and lazily loads secondary routes with Suspense fallback', async () => {
    window.history.pushState({}, '', '/patients');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Patients Directory' })).toBeInTheDocument();
    });

    expect(screen.getByText('Eleanor Vance')).toBeInTheDocument();
  });
});
