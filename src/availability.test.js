import { describe, it, expect } from 'vitest';
import { checkAvailability, validateInput } from './availability.ts';

const NOW = 8 * 60;

describe('checkAvailability', () => {
  it('T01 overlap is Unavailable', () => {
    const bookings = [{ start: 600, end: 660 }];
    expect(checkAvailability(630, 690, false, bookings, NOW).status).toBe('unavailable');
  });

  it('T02 BUG-A: touching endpoint is Available', () => {
    const bookings = [{ start: 600, end: 660 }];
    expect(checkAvailability(660, 720, false, bookings, NOW).status).toBe('available');
  });

  it('T02 extra: touching the start of a booking is Available', () => {
    const bookings = [{ start: 600, end: 660 }];
    expect(checkAvailability(540, 600, false, bookings, NOW).status).toBe('available');
  });

  it('T03 BUG-B: bookings array is not modified', () => {
    const bookings = [
      { start: 840, end: 900 },
      { start: 540, end: 600 },
    ];
    const copy = structuredClone(bookings);
    checkAvailability(720, 780, false, bookings, NOW);
    expect(bookings).toEqual(copy);
  });

  it('T03 extra: an overlapping request does not modify bookings', () => {
    const bookings = [
      { start: 840, end: 900 },
      { start: 540, end: 600 },
    ];
    const copy = structuredClone(bookings);
    checkAvailability(530, 610, false, bookings, NOW);
    expect(bookings).toEqual(copy);
  });

  it('AC1: rejects a start equal to the current time', () => {
    const result = checkAvailability(NOW, 600, false, [], NOW);
    expect(result.status).toBe('unavailable');
  });

  it('AC1: rejects a start before the current time', () => {
    expect(checkAvailability(NOW - 10, 600, false, [], NOW).status).toBe('unavailable');
  });

  it('AC1: accepts a start one minute after the current time', () => {
    expect(checkAvailability(NOW + 1, 600, false, [], NOW).status).toBe('available');
  });

  it('AC1: rejects a reversed interval', () => {
    expect(checkAvailability(720, 700, false, [], NOW).status).toBe('unavailable');
  });

  it('AC1: rejects an empty interval where start equals end', () => {
    expect(checkAvailability(700, 700, false, [], NOW).status).toBe('unavailable');
  });

  it('AC2: rejects a 121-minute duration', () => {
    expect(checkAvailability(600, 721, false, [], NOW).status).toBe('unavailable');
  });

  it('AC2: accepts exactly 120 minutes', () => {
    expect(checkAvailability(600, 720, false, [], NOW).status).toBe('available');
  });

  it('AC3: rejects a blocked room', () => {
    expect(checkAvailability(600, 660, true, [], NOW).status).toBe('unavailable');
  });

  it('AC4: rejects an overlap', () => {
    const bookings = [{ start: 600, end: 660 }];
    expect(checkAvailability(650, 700, false, bookings, NOW).status).toBe('unavailable');
  });

  it('AC4: allows a request touching an existing booking at its end', () => {
    const bookings = [{ start: 600, end: 660 }];
    expect(checkAvailability(660, 720, false, bookings, NOW).status).toBe('available');
  });

  it('AC4: rejects a request that fully contains an existing booking', () => {
    const bookings = [{ start: 600, end: 660 }];
    expect(checkAvailability(590, 680, false, bookings, NOW).status).toBe('unavailable');
  });

  it('AC4: rejects a request fully inside an existing booking', () => {
    const bookings = [{ start: 600, end: 660 }];
    expect(checkAvailability(610, 650, false, bookings, NOW).status).toBe('unavailable');
  });

  it('AC6: unavailable results carry a reason', () => {
    const bookings = [{ start: 600, end: 660 }];
    expect(checkAvailability(630, 690, false, bookings, NOW)).toEqual({
      status: 'unavailable',
      reason: 'Overlaps with existing booking (10:00 – 11:00).',
    });
  });

  it('AC5: the shared booking fixture is not modified by checks', () => {
    const fixture = [{ start: 600, end: 660 }];
    const copy = structuredClone(fixture);
    checkAvailability(630, 690, false, fixture);
    checkAvailability(660, 720, false, fixture);
    expect(fixture).toEqual(copy);
  });
});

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
});
