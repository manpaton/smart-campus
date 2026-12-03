import type { Booking } from './availability';

export type Equipment = 'projector' | 'whiteboard' | 'video-conference' | 'microphone';

export type Room = {
  readonly id: string;
  readonly name: string;
  readonly capacity: number;
  readonly equipment: readonly Equipment[];
  readonly blocked: boolean;
  readonly bookings: readonly Booking[];
};

export const ROOMS: readonly Room[] = Object.freeze([
  Object.freeze({
    id: 'A-101',
    name: 'Room A-101',
    capacity: 30,
    equipment: Object.freeze(['projector', 'whiteboard'] as Equipment[]),
    blocked: false,
    bookings: Object.freeze([{ start: 600, end: 660 }]),
  }),
  Object.freeze({
    id: 'B-204',
    name: 'Room B-204',
    capacity: 12,
    equipment: Object.freeze(['whiteboard'] as Equipment[]),
    blocked: false,
    bookings: Object.freeze([{ start: 720, end: 780 }]),
  }),
  Object.freeze({
    id: 'C-310',
    name: 'Room C-310',
    capacity: 60,
    equipment: Object.freeze(['projector', 'microphone', 'video-conference'] as Equipment[]),
    blocked: false,
    bookings: Object.freeze([]),
  }),
  Object.freeze({
    id: 'D-012',
    name: 'Room D-012',
    capacity: 8,
    equipment: Object.freeze(['whiteboard', 'video-conference'] as Equipment[]),
    blocked: true,
    bookings: Object.freeze([{ start: 900, end: 960 }]),
  }),
]);

export function getRoomById(id: string): Room | undefined {
  return ROOMS.find((room) => room.id === id);
}
