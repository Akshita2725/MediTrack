import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '../useDebounce.js';

describe('useDebounce hook', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('returns initial value immediately and delays updates until timeout elapses', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 400 } }
    );

    expect(result.current).toBe('initial');

    rerender({ value: 'Eleanor', delay: 400 });
    expect(result.current).toBe('initial');

    act(() => {
      jest.advanceTimersByTime(399);
    });
    expect(result.current).toBe('initial');

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe('Eleanor');
  });

  test('resets debounce timer when value changes rapidly', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 400),
      { initialProps: { value: '' } }
    );

    rerender({ value: 'E' });
    act(() => {
      jest.advanceTimersByTime(250);
    });

    rerender({ value: 'El' });
    act(() => {
      jest.advanceTimersByTime(250);
    });
    expect(result.current).toBe('');

    act(() => {
      jest.advanceTimersByTime(150);
    });
    expect(result.current).toBe('El');
  });
});
