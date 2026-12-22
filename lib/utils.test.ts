import { describe, expect, it } from 'vitest';
import { cn, formatDate } from './utils';

describe('cn', () => {
  it('lets later Tailwind classes win', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
    expect(cn('text-sm', false && 'hidden', 'font-bold')).toBe('text-sm font-bold');
  });
});

describe('formatDate', () => {
  it('formats a date and handles placeholders', () => {
    expect(formatDate('2026-11-16T12:00:00Z')).toBe('Nov 16, 2026');
    expect(formatDate('0001-01-01T00:00:00')).toBe('N/A');
    expect(formatDate('')).toBe('N/A');
  });

  it('returns the input when it cannot parse a date', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });
});
