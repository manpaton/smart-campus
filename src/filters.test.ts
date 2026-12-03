import { describe, it, expect } from 'vitest';
import { ROOMS } from './rooms';
import { filterRooms } from './filters';

const idsOf = (rooms: readonly { id: string }[]) => rooms.map((room) => room.id);

describe('filterRooms', () => {
  it('F1: rejects rooms below the requested capacity', () => {
    const ids = idsOf(filterRooms(ROOMS, 20, []));
    expect(ids).not.toContain('B-204');
    expect(ids).not.toContain('D-012');
    expect(ids).toContain('A-101');
    expect(ids).toContain('C-310');
  });

  it('F2: requires every requested equipment item', () => {
    const ids = idsOf(filterRooms(ROOMS, 1, ['projector', 'whiteboard']));
    expect(ids).toEqual(['A-101']);
  });

  it('F2: rejects a room missing one requested equipment item', () => {
    const ids = idsOf(filterRooms(ROOMS, 1, ['whiteboard']));
    expect(ids).toContain('B-204');
    expect(ids).not.toContain('C-310');
  });

  it('F3: never returns a blocked room', () => {
    const ids = idsOf(filterRooms(ROOMS, 1, []));
    expect(ids).not.toContain('D-012');
  });

  it('F3: excludes a blocked room even when it matches every other criterion', () => {
    const ids = idsOf(filterRooms(ROOMS, 8, ['whiteboard', 'video-conference']));
    expect(ids).toEqual([]);
  });

  it('returns an empty array when no room matches the combined criteria', () => {
    expect(filterRooms(ROOMS, 50, ['projector', 'whiteboard'])).toEqual([]);
  });

  it('does not mutate the original rooms array', () => {
    const before = idsOf(ROOMS);
    const beforeLength = ROOMS.length;
    filterRooms(ROOMS, 20, ['projector']);
    expect(ROOMS.length).toBe(beforeLength);
    expect(idsOf(ROOMS)).toEqual(before);
  });

  it('NaN capacity behaves the same as 0 capacity', () => {
    const nanIds = idsOf(filterRooms(ROOMS, NaN, []));
    const zeroIds = idsOf(filterRooms(ROOMS, 0, []));
    expect(nanIds).toEqual(zeroIds);
  });
});
