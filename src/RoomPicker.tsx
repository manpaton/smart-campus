import type { Equipment, Room } from './rooms';

const EQUIPMENT_LABELS: Record<Equipment, string> = {
  projector: 'Projector',
  whiteboard: 'Whiteboard',
  'video-conference': 'Video conference',
  microphone: 'Microphone',
};

const EQUIPMENT_OPTIONS = Object.keys(EQUIPMENT_LABELS) as Equipment[];

type RoomPickerProps = {
  rooms: readonly Room[];
  capacityFilter: number;
  equipmentFilter: Equipment[];
  selectedRoomId: string | null;
  onCapacityChange: (value: number) => void;
  onToggleEquipment: (item: Equipment) => void;
  onSelectRoom: (id: string) => void;
};

export function RoomPicker({
  rooms,
  capacityFilter,
  equipmentFilter,
  selectedRoomId,
  onCapacityChange,
  onToggleEquipment,
  onSelectRoom,
}: RoomPickerProps) {
  return (
    <section className="picker-card">
      <h3>Find a room</h3>
      <p className="hint">Filter by capacity and equipment, then pick a room to check.</p>

      <div className="picker-filters">
        <label className="field">
          <span className="field-label">Minimum capacity</span>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            value={capacityFilter || ''}
            onChange={(e) => {
              const parsed = Math.floor(Number(e.target.value));
              onCapacityChange(Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
            }}
            placeholder="Any"
          />
        </label>

        <div className="field">
          <span className="field-label">Equipment</span>
          <div className="chip-row">
            {EQUIPMENT_OPTIONS.map((item) => {
              const active = equipmentFilter.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  className={`chip ${active ? 'active' : ''}`}
                  aria-pressed={active}
                  onClick={() => onToggleEquipment(item)}
                >
                  {EQUIPMENT_LABELS[item]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <span className="field-label room-list-label">Matching rooms ({rooms.length})</span>
      {rooms.length === 0 ? (
        <p className="empty-state">No rooms match your criteria. Try a lower capacity or fewer equipment filters.</p>
      ) : (
        <div className="room-list" role="radiogroup" aria-label="Matching rooms">
          {rooms.map((room) => {
            const selected = room.id === selectedRoomId;
            return (
              <button
                key={room.id}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`room-option ${selected ? 'selected' : ''}`}
                onClick={() => onSelectRoom(room.id)}
              >
                <span className="room-option-name">{room.name}</span>
                <span className="room-option-meta">
                  Up to {room.capacity} people · {room.equipment.map((eq) => EQUIPMENT_LABELS[eq]).join(', ')}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
