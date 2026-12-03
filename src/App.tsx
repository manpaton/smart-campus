import { useEffect, useMemo, useRef, useState } from 'react';
import {
  NOW,
  MAX_DURATION,
  DAY_END,
  classifyReason,
  evaluateRoom,
  formatTime,
  type CheckResult,
  type RoomEvaluation,
} from './availability';
import { ROOMS, getRoomById, type Equipment } from './rooms';
import { filterRooms } from './filters';
import { validateInput } from './validation';
import { RoomPicker } from './RoomPicker';
import {
  explainWithMockLlm,
  fallbackExplanation,
  type ReasonCode,
  type ExplanationInput,
} from './explanation';

export { classifyReason };

export default function App() {
  const [capacityFilter, setCapacityFilter] = useState(0);
  const [equipmentFilter, setEquipmentFilter] = useState<Equipment[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [startRaw, setStartRaw] = useState('');
  const [endRaw, setEndRaw] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [evaluation, setEvaluation] = useState<RoomEvaluation | null>(null);
  const [checkedSlot, setCheckedSlot] = useState<{ start: number; end: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [explanationLoading, setExplanationLoading] = useState(false);
  const [explanationError, setExplanationError] = useState<string | null>(null);
  const explainRequestId = useRef(0);

  const filteredRooms = useMemo(
    () => filterRooms(ROOMS, capacityFilter, equipmentFilter),
    [capacityFilter, equipmentFilter],
  );
  const selectedRoom = selectedRoomId === null ? undefined : getRoomById(selectedRoomId);
  const bookings = selectedRoom?.bookings ?? [];

  useEffect(() => {
    if (selectedRoomId !== null && !filteredRooms.some((room) => room.id === selectedRoomId)) {
      setSelectedRoomId(null);
    }
  }, [filteredRooms, selectedRoomId]);

  useEffect(() => {
    explainRequestId.current += 1;
    setResult(null);
    setEvaluation(null);
    setCheckedSlot(null);
    setError(null);
    setExplanation(null);
    setExplanationError(null);
    setExplanationLoading(false);
  }, [selectedRoomId]);

  const timelineHours = useMemo(() => {
    const hours: number[] = [];
    for (let h = 0; h <= 24; h += 2) hours.push(h * 60);
    return hours;
  }, []);

  function handleToggleEquipment(item: Equipment) {
    setEquipmentFilter((prev) =>
      prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item],
    );
  }

  function handleCheck() {
    if (!selectedRoom) return;
    const validation = validateInput(startRaw, endRaw);
    if (!validation.ok) {
      setError(validation.reason);
      setResult(null);
      return;
    }
    setError(null);
    explainRequestId.current += 1;
    setExplanation(null);
    setExplanationError(null);
    setCheckedSlot({ start: validation.start, end: validation.end });
    const roomEval = evaluateRoom(
      selectedRoom,
      validation.start,
      validation.end,
      capacityFilter,
      equipmentFilter,
      blocked,
    );
    setEvaluation(roomEval);
    setResult(roomEval.timeResult);
  }

  function handleReset() {
    explainRequestId.current += 1;
    setStartRaw('');
    setEndRaw('');
    setBlocked(false);
    setResult(null);
    setEvaluation(null);
    setCheckedSlot(null);
    setError(null);
    setExplanation(null);
    setExplanationError(null);
    setExplanationLoading(false);
  }

  function deriveReasonCode(): ReasonCode {
    if (!result) return 'available';
    if (result.status === 'available') return 'available';
    return classifyReason(result.reason);
  }

  async function handleExplain() {
    if (!selectedRoom || !result || !checkedSlot) return;
    const input: ExplanationInput = {
      roomLabel: selectedRoom.name,
      start: checkedSlot.start,
      end: checkedSlot.end,
      isAvailable: result.status === 'available',
      reasonCode: deriveReasonCode(),
    };
    const requestId = ++explainRequestId.current;
    setExplanationLoading(true);
    setExplanationError(null);
    try {
      const response = await explainWithMockLlm(input);
      if (requestId !== explainRequestId.current) return;
      if (response.ok) {
        setExplanation(response.explanation);
      } else {
        setExplanation(fallbackExplanation(input));
        setExplanationError('Automatic explanation unavailable, showing deterministic fallback.');
      }
    } catch {
      if (requestId !== explainRequestId.current) return;
      setExplanation(fallbackExplanation(input));
      setExplanationError('Automatic explanation unavailable, showing deterministic fallback.');
    } finally {
      if (requestId === explainRequestId.current) {
        setExplanationLoading(false);
      }
    }
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="logo-badge">SC</div>
          <div>
            <h1>Smart Campus</h1>
            <p className="subtitle">Room Availability Checker</p>
          </div>
        </header>

        <RoomPicker
          rooms={filteredRooms}
          capacityFilter={capacityFilter}
          equipmentFilter={equipmentFilter}
          selectedRoomId={selectedRoomId}
          onCapacityChange={setCapacityFilter}
          onToggleEquipment={handleToggleEquipment}
          onSelectRoom={setSelectedRoomId}
        />

        <section className="room-card">
          <div className="room-card-top">
            <div>
              <span className="room-label">Checking</span>
              <h2>{selectedRoom ? selectedRoom.name : 'No room selected'}</h2>
            </div>
            <div className="now-badge">
              <span className="now-dot" />
              <div>
                <span className="now-label">Current time</span>
                <span className="now-value">{formatTime(NOW)} <span className="now-min">({NOW} min)</span></span>
              </div>
            </div>
          </div>

          {selectedRoom ? (
            <div className="timeline-wrapper">
              <div className="timeline">
                {bookings.map((b, i) => {
                  const leftPct = (b.start / DAY_END) * 100;
                  const widthPct = ((b.end - b.start) / DAY_END) * 100;
                  return (
                    <div
                      key={i}
                      className="timeline-booking"
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      title={`Booked ${formatTime(b.start)}–${formatTime(b.end)}`}
                    />
                  );
                })}
                <div
                  className="timeline-now"
                  style={{ left: `${(NOW / DAY_END) * 100}%` }}
                  title={`Now: ${formatTime(NOW)}`}
                />
              </div>
              <div className="timeline-axis">
                {timelineHours.map((m) => (
                  <span key={m} className="tick" style={{ left: `${(m / DAY_END) * 100}%` }}>
                    {formatTime(m)}
                  </span>
                ))}
              </div>
              <ul className="timeline-legend">
                {bookings.map((b, i) => (
                  <li key={i} className="timeline-legend-item">
                    <span className="timeline-legend-swatch" />
                    <span className="timeline-legend-text">
                      Booked {formatTime(b.start)}–{formatTime(b.end)}
                    </span>
                  </li>
                ))}
                <li className="timeline-legend-item">
                  <span className="timeline-legend-swatch timeline-legend-swatch-now" />
                  <span className="timeline-legend-text">
                    Now {formatTime(NOW)}
                  </span>
                </li>
              </ul>
            </div>
          ) : (
            <p className="muted">Select a room above to see its schedule.</p>
          )}
        </section>

        {selectedRoom && (
          <>
            <section className="bookings-section">
              <h3>Existing bookings</h3>
              {bookings.length === 0 ? (
                <p className="muted">No existing bookings today.</p>
              ) : (
                <ul className="booking-list">
                  {bookings.map((b, i) => (
                    <li key={i} className="booking-item">
                      <span className="booking-time">{formatTime(b.start)} – {formatTime(b.end)}</span>
                      <span className="booking-duration">{b.end - b.start} min</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="form-card">
              <h3>Check availability</h3>
              <p className="hint">
                Enter times as integer minutes after midnight (0–{DAY_END}). Max duration {MAX_DURATION} min.
              </p>

              <div className="form-grid">
                <label className="field">
                  <span className="field-label">Start (min)</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={startRaw}
                    onChange={(e) => setStartRaw(e.target.value)}
                    placeholder="e.g. 700"
                  />
                </label>
                <label className="field">
                  <span className="field-label">End (min)</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={endRaw}
                    onChange={(e) => setEndRaw(e.target.value)}
                    placeholder="e.g. 760"
                  />
                </label>
              </div>

              <label className={`checkbox-row ${blocked ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={blocked}
                  onChange={(e) => setBlocked(e.target.checked)}
                />
                <span className="checkbox-custom" />
                <span className="checkbox-text">Room is blocked</span>
              </label>

              {error && (
                <div className="error-banner" role="alert">
                  {error}
                </div>
              )}

              <div className="button-row">
                <button
                  className="btn-primary"
                  onClick={handleCheck}
                  disabled={explanationLoading}
                >
                  Check availability
                </button>
                <button className="btn-secondary" onClick={handleReset}>
                  Reset
                </button>
              </div>
            </section>
          </>
        )}

        {result && (
          <section
            className={`result-card ${result.status}`}
            role="status"
            aria-live="polite"
          >
            <div className="result-icon">
              {result.status === 'available' ? '✓' : '✕'}
            </div>
            <div className="result-body">
              <span className={`result-title ${result.status}`}>
                {result.status === 'available' ? 'Available' : 'Unavailable'}
              </span>
              {result.status === 'unavailable' && (
                <span className="result-reason">{result.reason}</span>
              )}
              {result.status === 'available' && (
                <span className="result-reason">
                  This time slot has no conflicts with existing bookings.
                  {evaluation && !evaluation.capacityOk && (
                    <span className="result-note">
                      Note: this room ({evaluation.room.capacity} seats) is below your requested capacity ({capacityFilter}).
                    </span>
                  )}
                  {evaluation && !evaluation.equipmentOk && (
                    <span className="result-note">
                      Note: this room is missing some requested equipment.
                    </span>
                  )}
                </span>
              )}
            </div>
          </section>
        )}

        {result && (
          <section className="explanation-section" aria-live="polite">
            {explanation === null && !explanationLoading && (
              <button
                className="btn-secondary btn-explain"
                onClick={handleExplain}
              >
                Explain availability
              </button>
            )}
            {explanationLoading && (
              <p className="explanation-loading muted">Preparing explanation…</p>
            )}
            {(explanation !== null || explanationError) && (
              <div className="explanation-card">
                <span className="explanation-label">Automatic explanation (mock)</span>
                {explanationError && (
                  <span className="explanation-fallback-note">{explanationError}</span>
                )}
                <p className="explanation-text">
                  {explanation ?? fallbackExplanation({
                    roomLabel: selectedRoom?.name ?? 'Room',
                    start: checkedSlot?.start ?? 0,
                    end: checkedSlot?.end ?? 0,
                    isAvailable: result.status === 'available',
                    reasonCode: deriveReasonCode(),
                  })}
                </p>
              </div>
            )}
          </section>
        )}

        <footer className="footer">
          <p>Prototype — availability check only. No bookings are created or confirmed.</p>
        </footer>
      </div>
    </div>
  );
}
