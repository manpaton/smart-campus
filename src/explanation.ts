export type ReasonCode =
  | 'available'
  | 'invalid-order'
  | 'past-time'
  | 'blocked'
  | 'too-long'
  | 'overlap';

export type ExplanationInput = {
  roomLabel: string;
  start: number;
  end: number;
  isAvailable: boolean;
  reasonCode: ReasonCode;
};

export type LlmFailure = 'timeout' | 'api-error' | 'missing-key' | 'invalid-output';

export type LlmResponse =
  | { ok: true; explanation: string }
  | { ok: false; error: LlmFailure };

const MAX_SENTENCES = 2;
const MAX_LENGTH = 200;
const TIMEOUT_MS = 3000;

const VALID_REASON_CODES: readonly ReasonCode[] = [
  'available',
  'invalid-order',
  'past-time',
  'blocked',
  'too-long',
  'overlap',
];

export function validateExplanationInput(
  input: unknown,
): input is ExplanationInput {
  if (typeof input !== 'object' || input === null) return false;
  const { roomLabel, start, end, isAvailable, reasonCode } =
    input as Record<string, unknown>;
  if (
    typeof roomLabel !== 'string' ||
    roomLabel.trim() === '' ||
    roomLabel.length > 100
  ) {
    return false;
  }
  if (
    typeof start !== 'number' ||
    typeof end !== 'number' ||
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    start >= end ||
    end > 1440
  ) {
    return false;
  }
  if (typeof isAvailable !== 'boolean') return false;
  return VALID_REASON_CODES.includes(reasonCode as ReasonCode);
}

function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

export function fallbackExplanation(input: ExplanationInput): string {
  const slot = `${input.roomLabel} from ${formatTime(input.start)} to ${formatTime(input.end)}`;
  if (input.isAvailable) {
    return `${slot} is free: no existing booking conflicts with this slot.`;
  }
  switch (input.reasonCode) {
    case 'invalid-order':
      return `${slot} is unavailable: the end time must be after the start time.`;
    case 'past-time':
      return `${slot} is unavailable: the start time must be after the current time.`;
    case 'blocked':
      return `${slot} is unavailable: the room is currently blocked.`;
    case 'too-long':
      return `${slot} is unavailable: requested duration (${input.end - input.start} min) exceeds the 120-minute maximum.`;
    case 'overlap':
      return `${slot} is unavailable: it overlaps an existing booking.`;
    default:
      return `${slot} is unavailable for this slot.`;
  }
}

export function validateOutput(explanation: unknown): boolean {
  if (typeof explanation !== 'string') return false;
  const trimmed = explanation.trim();
  if (trimmed === '' || trimmed.length > MAX_LENGTH) return false;
  const sentences = trimmed.split(/[.!?]+/).filter((s) => s.trim() !== '');
  return sentences.length <= MAX_SENTENCES;
}

/**
- Mock LLM adapter: no network, no keys. Derives an explanation
- deterministically from the structured input. `forceFailure` simulates the
- failure modes a real API could produce; a simulated timeout honors the
- 3s budget, other failures fail fast. All failures resolve to the same
- shape so callers always fall back to `fallbackExplanation`.
 */
export async function explainWithMockLlm(
  input: ExplanationInput,
  forceFailure?: LlmFailure,
): Promise<LlmResponse> {
  if (forceFailure === 'timeout') {
    await new Promise<void>((resolve) => setTimeout(resolve, TIMEOUT_MS));
    return { ok: false, error: 'timeout' };
  }
  if (forceFailure === 'api-error' || forceFailure === 'missing-key') {
    return { ok: false, error: forceFailure };
  }

  if (!validateExplanationInput(input)) {
    return { ok: false, error: 'invalid-output' };
  }
  const explanation = fallbackExplanation(input);
  if (!validateOutput(explanation)) {
    return { ok: false, error: 'invalid-output' };
  }
  return { ok: true, explanation };
}