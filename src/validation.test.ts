import { describe, it, expect } from 'vitest';
import { validateInput, validateCapacityFilter } from './validation';

describe('validateInput', () => {
  it('rejects missing, non-integer, and reversed times (AC1)', () => {
    expect(validateInput('', '600').ok).toBe(false);
    expect(validateInput('10.5', '600').ok).toBe(false);
    expect(validateInput('700', '700').ok).toBe(false);
  });

  it('accepts a valid integer range', () => {
    expect(validateInput('600', '660')).toEqual({ ok: true, start: 600, end: 660 });
  });

  it('accepts start 0 and end 1440 as valid values (AC1)', () => {
    expect(validateInput('0', '1440')).toEqual({ ok: true, start: 0, end: 1440 });
  });

  it('rejects an end above 1440 (AC1)', () => {
    expect(validateInput('600', '1441').ok).toBe(false);
  });

  it('rejects a negative start (AC1)', () => {
    expect(validateInput('-5', '600').ok).toBe(false);
  });

  it('handles whitespace-padded input cleanly', () => {
    expect(validateInput('  600  ', '  660  ')).toEqual({ ok: true, start: 600, end: 660 });
  });
});

describe('validateCapacityFilter', () => {
  it('treats empty string as 0 (no filter)', () => {
    expect(validateCapacityFilter('')).toEqual({ ok: true, value: 0 });
  });

  it('accepts a non-negative integer', () => {
    expect(validateCapacityFilter(20)).toEqual({ ok: true, value: 20 });
  });

  it('accepts zero', () => {
    expect(validateCapacityFilter(0)).toEqual({ ok: true, value: 0 });
  });

  it('rejects NaN', () => {
    expect(validateCapacityFilter(NaN).ok).toBe(false);
  });

  it('rejects negative values', () => {
    expect(validateCapacityFilter(-5).ok).toBe(false);
  });

  it('floors fractional values', () => {
    expect(validateCapacityFilter(12.9)).toEqual({ ok: true, value: 12 });
  });
});
