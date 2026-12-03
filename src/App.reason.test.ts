import { describe, it, expect } from 'vitest';
import { classifyReason } from './App';

describe('classifyReason', () => {
  it('maps the exact reason strings produced by checkAvailability', () => {
    expect(classifyReason('Overlaps with existing booking (08:00 – 09:00).')).toBe('overlap');
    expect(classifyReason('This room is currently blocked and cannot be booked.')).toBe('blocked');
    expect(
      classifyReason('Requested duration is 130 minutes, which exceeds the 120-minute maximum.'),
    ).toBe('too-long');
    expect(classifyReason('Start time must be strictly after the current time (09:00).')).toBe(
      'past-time',
    );
    expect(classifyReason('End time must be after start time.')).toBe('invalid-order');
  });

  it('stays stable under minor wording changes', () => {
    expect(classifyReason('Conflicts with an existing booking.')).toBe('overlap');
    expect(classifyReason('Room is BLOCKED for maintenance.')).toBe('blocked');
    expect(classifyReason('Duration is too long for a single slot.')).toBe('too-long');
    expect(classifyReason('Start time is in the past.')).toBe('past-time');
    expect(classifyReason('Start time must be before the end time.')).toBe('invalid-order');
  });
});
