import type { Equipment, Room } from './rooms';

export function filterRooms(
  rooms: readonly Room[],
  requestedCapacity: number,
  requestedEquipment: Equipment[],
): Room[] {
  return rooms.filter(
    (room) =>
      room.capacity >= requestedCapacity &&
      requestedEquipment.every((item) => room.equipment.includes(item)) &&
      !room.blocked,
  );
}
