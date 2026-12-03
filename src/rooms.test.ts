import { describe, it, expect } from 'vitest';
import { ROOMS, getRoomById, type Room } from './rooms';
import type { Booking } from './availability';

describe('ROOMS', () => {
  it('contains at least 4 rooms', () => {
    expect(ROOMS.length).toBeGreaterThanOrEqual(4);
  });

  it('has unique room ids', () => {
    const ids = ROOMS.map((room) => room.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every room a non-empty name, a positive capacity, and a bookings array', () => {
    for (const room of ROOMS) {
      expect(room.name.trim().length).toBeGreaterThan(0);
      expect(room.capacity).toBeGreaterThan(0);
      expect(Array.isArray(room.bookings)).toBe(true);
    }
  });

  it('has every booking with start before end', () => {
    for (const room of ROOMS) {
      for (const booking of room.bookings) {
        expect(booking.start).toBeLessThan(booking.end);
      }
    }
  });

  it('has at least one blocked room', () => {
    expect(ROOMS.some((room) => room.blocked)).toBe(true);
  });

  it('prevents pushing into a room bookings array', () => {
    const room = ROOMS[0];
    const before = room.bookings.length;
    expect(() => (room.bookings as Booking[]).push({ start: 0, end: 30 })).toThrow();
    expect(room.bookings.length).toBe(before);
    expect(getRoomById(room.id)?.bookings.length).toBe(before);
  });
});

describe('getRoomById', () => {
  it('returns the matching room', () => {
    const room = getRoomById('B-204') as Room;
    expect(room.id).toBe('B-204');
    expect(room.capacity).toBe(12);
  });

  it('returns undefined for an unknown id', () => {
    expect(getRoomById('Z-999')).toBeUndefined();
  });
});
