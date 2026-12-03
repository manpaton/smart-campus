import { NOW, MAX_DURATION, DAY_END } from './constants';
import type { Equipment, Room } from './rooms';
import type { ReasonCode } from './explanation';
import { validateInput } from './validation';

export type Booking = {
  start: number;
  end: number;
};

export type CheckResult =
  | { status: 'available' }
  | { status: 'unavailable'; reason: string };

export type ValidationResult =
  | { ok: true; start: number; end: number }
  | { ok: false; reason: string };

export { NOW, MAX_DURATION, DAY_END };
export { validateInput };

const REASON_MATCHERS: ReadonlyArray<readonly [RegExp, ReasonCode]> = [
  [/overlap|conflict/i, 'overlap'],
  [/block/i, 'blocked'],
  [/exceed|max|too long|duration/i, 'too-long'],
  [/current time|past/i, 'past-time'],
];

export function classifyReason(reason: string): ReasonCode {
  for (const [pattern, code] of REASON_MATCHERS) {
    if (pattern.test(reason)) return code;
  }
  return 'invalid-order';
}

export type RoomEvaluation = {
  room: Room;
  capacityOk: boolean;
  equipmentOk: boolean;
  timeResult: CheckResult;
};

export function evaluateRoom(
  room: Room,
  start: number,
  end: number,
  requestedCapacity: number,
  requestedEquipment: readonly Equipment[],
  blocked: boolean = room.blocked,
  now: number = NOW,
): RoomEvaluation {
  const capacityOk = room.capacity >= requestedCapacity;
  const equipmentOk = requestedEquipment.every((item) => room.equipment.includes(item));
  const timeResult = checkAvailability(start, end, blocked, [...room.bookings], now);
  return { room, capacityOk, equipmentOk, timeResult };
}

export function checkAvailability(
  start: number,
  end: number,
  blocked: boolean,
  bookings: Booking[],
  now: number = NOW,
): CheckResult {
  if (start >= end) {
    return { status: 'unavailable', reason: 'End time must be after start time.' };
  }

  if (start <= now) {
    return {
      status: 'unavailable',
      reason: `Start time must be strictly after the current time (${formatTime(now)}).`,
    };
  }

  if (blocked) {
    return { status: 'unavailable', reason: 'This room is currently blocked and cannot be booked.' };
  }

  const duration = end - start;
  if (duration > MAX_DURATION) {
    return {
      status: 'unavailable',
      reason: `Requested duration is ${duration} minutes, which exceeds the ${MAX_DURATION}-minute maximum.`,
    };
  }

  for (const b of bookings) {
    const overlaps = start < b.end && b.start < end;
    if (overlaps) {
      return {
        status: 'unavailable',
        reason: `Overlaps with existing booking (${formatTime(b.start)} – ${formatTime(b.end)}).`,
      };
    }
  }

  return { status: 'available' };
}

export function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}
