import {
  formatClinicalDate,
  getWeekScheduleDays,
  getTodayISODate,
  getCurrentDateFormatted,
  getCurrentTimeFormatted
} from '../dateUtils.js';

describe('dateUtils', () => {
  test('formatClinicalDate formats valid ISO date strings and handles empty/invalid values', () => {
    expect(formatClinicalDate('')).toBe('');
    expect(formatClinicalDate(null)).toBe('');
    expect(formatClinicalDate('invalid')).toBe('invalid');
    expect(formatClinicalDate('2026-08-17')).toBe('Aug 17, 2026');
  });

  test('getWeekScheduleDays returns 6 sequential days with isToday on index 1', () => {
    const base = new Date(2026, 7, 17, 12, 0, 0); // Aug 17, 2026
    const days = getWeekScheduleDays(base);

    expect(days).toHaveLength(6);
    expect(days[0].isToday).toBe(false);
    expect(days[1].isToday).toBe(true);
    expect(days[1].dayNumber).toBe('17');
    expect(days[2].dayNumber).toBe('18');
  });

  test('getTodayISODate returns YYYY-MM-DD string', () => {
    expect(getTodayISODate()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('getCurrentDateFormatted and getCurrentTimeFormatted return non-empty formatted strings', () => {
    expect(typeof getCurrentDateFormatted()).toBe('string');
    expect(getCurrentDateFormatted().length).toBeGreaterThan(5);
    expect(typeof getCurrentTimeFormatted()).toBe('string');
    expect(getCurrentTimeFormatted()).toMatch(/AM|PM/i);
  });
});
