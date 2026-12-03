import { describe, it, expect } from 'vitest';
import { evaluateRoom, classifyReason } from './availability';
import { ROOMS } from './rooms';

const NOW = 8 * 60;

describe('evaluateRoom', () => {
  it('reports capacityOk true when room meets requested capacity', () => {
    const room = ROOMS.find((r) => r.id === 'A-101')!;
    const evalResult = evaluateRoom(room, 700, 760, 20, [], false, NOW);
    expect(evalResult.capacityOk).toBe(true);
  });

  it('reports capacityOk false when room is below requested capacity', () => {
    const room = ROOMS.find((r) => r.id === 'B-204')!;
    const evalResult = evaluateRoom(room, 700, 760, 50, [], false, NOW);
    expect(evalResult.capacityOk).toBe(false);
  });

  it('reports equipmentOk true when room has all requested equipment', () => {
    const room = ROOMS.find((r) => r.id === 'A-101')!;
    const evalResult = evaluateRoom(room, 700, 760, 0, ['projector'], false, NOW);
    expect(evalResult.equipmentOk).toBe(true);
  });

  it('reports equipmentOk false when room is missing requested equipment', () => {
    const room = ROOMS.find((r) => r.id === 'B-204')!;
    const evalResult = evaluateRoom(room, 700, 760, 0, ['projector'], false, NOW);
    expect(evalResult.equipmentOk).toBe(false);
  });

  it('timeResult reflects overlap from the room bookings', () => {
    const room = ROOMS.find((r) => r.id === 'A-101')!;
    const evalResult = evaluateRoom(room, 630, 690, 0, [], false, NOW);
    expect(evalResult.timeResult.status).toBe('unavailable');
  });

  it('timeResult is available when no overlap and time is valid', () => {
    const room = ROOMS.find((r) => r.id === 'A-101')!;
    const evalResult = evaluateRoom(room, 700, 760, 0, [], false, NOW);
    expect(evalResult.timeResult.status).toBe('available');
  });

  it('does not mutate the room bookings array', () => {
    const room = ROOMS.find((r) => r.id === 'A-101')!;
    const before = room.bookings.length;
    evaluateRoom(room, 700, 760, 0, [], false, NOW);
    expect(room.bookings.length).toBe(before);
  });
});

describe('classifyReason (re-exported from availability)', () => {
  it('maps overlap reason strings', () => {
    expect(classifyReason('Overlaps with existing booking (10:00 – 11:00).')).toBe('overlap');
  });

  it('falls back to invalid-order for unrecognized reasons', () => {
    expect(classifyReason('Something completely unexpected.')).toBe('invalid-order');
  });
});
