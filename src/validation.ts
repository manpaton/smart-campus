import { DAY_END } from './constants';

export type ValidationResult =
  | { ok: true; start: number; end: number }
  | { ok: false; reason: string };

export type CapacityValidationResult =
  | { ok: true; value: number }
  | { ok: false; reason: string };

export function validateInput(
  startRaw: string,
  endRaw: string,
): ValidationResult {
  if (startRaw.trim() === '' || endRaw.trim() === '') {
    return { ok: false, reason: 'Please fill in both start and end times.' };
  }

  if (!/^-?\d+$/.test(startRaw.trim()) || !/^-?\d+$/.test(endRaw.trim())) {
    return { ok: false, reason: 'Start and end must be whole numbers (integer minutes).' };
  }

  const start = Number(startRaw.trim());
  const end = Number(endRaw.trim());

  if (start < 0 || start > DAY_END) {
    return { ok: false, reason: `Start time must be between 0 and ${DAY_END} (minutes after midnight).` };
  }
  if (end < 0 || end > DAY_END) {
    return { ok: false, reason: `End time must be between 0 and ${DAY_END} (minutes after midnight).` };
  }
  if (start >= end) {
    return { ok: false, reason: 'End time must be after start time.' };
  }

  return { ok: true, start, end };
}

export function validateCapacityFilter(
  raw: number | string,
): CapacityValidationResult {
  if (raw === '' || raw === null || raw === undefined) {
    return { ok: true, value: 0 };
  }
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) {
    return { ok: false, reason: 'Minimum capacity must be a non-negative number.' };
  }
  return { ok: true, value: Math.floor(num) };
}
