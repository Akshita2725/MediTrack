import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext.jsx';
import { ToastProvider } from '../../context/ToastContext.jsx';
import { CartProvider } from '../../context/CartContext.jsx';
import { DoctorsPage } from '../DoctorsPage.jsx';
import { PharmacyStorePage } from '../PharmacyStorePage.jsx';

describe('DoctorsPage and PharmacyStorePage', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('DoctorsPage filters by specialty, debounced search, and updates duty status', async () => {
    render(
      <MemoryRouter>
        <AppProvider>
          <DoctorsPage />
        </AppProvider>
      </MemoryRouter>
    );
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('Dr. Aneez Patel')).toBeInTheDocument();

    // Filter by Dermatology specialty button
    fireEvent.click(screen.getByRole('button', { name: 'Dermatology' }));
    expect(screen.getByText('Dr. Sarah Jenkins')).toBeInTheDocument();
    expect(screen.queryByText('Dr. Aneez Patel')).not.toBeInTheDocument();

    // Reset filters
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('Dr. Aneez Patel')).toBeInTheDocument();

    // Debounced search
    fireEvent.change(screen.getByLabelText('Search doctors'), {
      target: { value: 'Neurology' }
    });
    expect(screen.getByText('Dr. Aneez Patel')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(400);
    });

    await waitFor(() => {
      expect(screen.queryByText('Dr. Aneez Patel')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Dr. Marcus Vance')).toBeInTheDocument();

    // Update doctor duty status
    const dutySelect = screen.getByLabelText('Duty status for Dr. Marcus Vance');
    fireEvent.change(dutySelect, { target: { value: 'On Duty' } });
    expect(dutySelect.value).toBe('On Duty');
  });

  test('PharmacyStorePage filters categories, sorts by price, adds to cart, and checks out', async () => {
    render(
      <MemoryRouter>
        <ToastProvider>
          <CartProvider>
            <PharmacyStorePage />
          </CartProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Pharmacy & Health Store')).toBeInTheDocument();

    // Filter by Diagnostic category
    fireEvent.click(screen.getByRole('button', { name: 'Diagnostic' }));
    expect(screen.getByText('Digital Pulse Oximeter Pro')).toBeInTheDocument();
    expect(screen.queryByText('Ibuprofen 400mg Softgels')).not.toBeInTheDocument();

    // Reset and test price sort
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    fireEvent.change(screen.getByLabelText('Sort medicines'), {
      target: { value: 'price-asc' }
    });
    const productHeadings = screen.getAllByRole('heading', { level: 3 });
    expect(productHeadings[0]).toHaveTextContent('Ibuprofen 400mg Softgels'); // $12.00

    // Add product to cart
    const addButtons = screen.getAllByRole('button', { name: /\+ Add to Cart/i });
    fireEvent.click(addButtons[0]); // Ibuprofen 400mg Softgels

    expect(screen.getByText(/Your Cart \(2\)/i)).toBeInTheDocument();

    // Checkout clears cart and shows confirmation
    const checkoutBtn = screen.getByRole('button', { name: /Checkout & Order/i });
    fireEvent.click(checkoutBtn);

    expect(screen.getByText(/Order placed successfully!/i)).toBeInTheDocument();
    expect(screen.getByText(/Your Cart \(0\)/i)).toBeInTheDocument();
  });
});
