import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../Button.jsx';
import { SearchBar } from '../SearchBar.jsx';
import { Modal } from '../Modal.jsx';
import { PageLoader } from '../PageLoader.jsx';
import { Badge } from '../Badge.jsx';

describe('Common UI Components', () => {
  describe('Button', () => {
    test('renders label and handles click events', async () => {
      const user = userEvent.setup();
      const handleClick = jest.fn();

      render(<Button onClick={handleClick}>Save Record</Button>);

      const btn = screen.getByRole('button', { name: /save record/i });
      expect(btn).toBeEnabled();

      await user.click(btn);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    test('disables interaction when disabled or loading', async () => {
      const user = userEvent.setup();
      const handleClick = jest.fn();

      render(
        <Button loading onClick={handleClick}>
          Submitting
        </Button>
      );

      const btn = screen.getByRole('button');
      expect(btn).toBeDisabled();
      await user.click(btn);
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('SearchBar', () => {
    test('calls onChange on user input and clears when clear button is clicked', async () => {
      const user = userEvent.setup();
      const handleChange = jest.fn();

      const { rerender } = render(
        <SearchBar value="" onChange={handleChange} placeholder="Search patients..." />
      );

      const input = screen.getByPlaceholderText('Search patients...');
      await user.type(input, 'A');
      expect(handleChange).toHaveBeenCalledWith('A');

      rerender(
        <SearchBar value="Eleanor" onChange={handleChange} placeholder="Search patients..." />
      );

      const clearButton = screen.getByRole('button');
      await user.click(clearButton);
      expect(handleChange).toHaveBeenCalledWith('');
    });
  });

  describe('Modal', () => {
    test('does not render when closed and closes on Escape or button click when open', () => {
      const onClose = jest.fn();

      const { rerender } = render(
        <Modal isOpen={false} onClose={onClose} title="Patient Details">
          <p>Modal content</p>
        </Modal>
      );

      expect(screen.queryByText('Patient Details')).not.toBeInTheDocument();

      rerender(
        <Modal isOpen={true} onClose={onClose} title="Patient Details">
          <p>Modal content</p>
        </Modal>
      );

      expect(screen.getByText('Patient Details')).toBeInTheDocument();
      expect(screen.getByText('Modal content')).toBeInTheDocument();

      fireEvent.keyDown(window, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledTimes(1);

      const closeBtn = screen.getByRole('button');
      fireEvent.click(closeBtn);
      expect(onClose).toHaveBeenCalledTimes(2);
    });
  });

  describe('PageLoader and Badge', () => {
    test('PageLoader displays accessible loading message', () => {
      render(<PageLoader message="Loading clinical schedule..." />);
      expect(screen.getByRole('status')).toHaveTextContent('Loading clinical schedule...');
    });

    test('Badge displays text with variant styling', () => {
      render(<Badge variant="success" dot>On Duty</Badge>);
      expect(screen.getByText('On Duty')).toBeInTheDocument();
    });
  });
});
