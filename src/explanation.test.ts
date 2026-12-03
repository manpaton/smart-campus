import { describe, it, expect } from 'vitest';
import {
  explainWithMockLlm,
  fallbackExplanation,
  validateExplanationInput,
  validateOutput,
  type ExplanationInput,
} from './explanation';

const baseInput: ExplanationInput = {
  roomLabel: 'Room A-101',
  start: 600,
  end: 660,
  isAvailable: false,
  reasonCode: 'overlap',
};

describe('validateExplanationInput', () => {
  it('accepts a well-formed input', () => {
    expect(validateExplanationInput(baseInput)).toBe(true);
  });

  it('rejects empty, non-string, or overly long room labels', () => {
    expect(
      validateExplanationInput({ ...baseInput, roomLabel: '' }),
    ).toBe(false);
    expect(
      validateExplanationInput({ ...baseInput, roomLabel: '   ' }),
    ).toBe(false);
    expect(
      validateExplanationInput({ ...baseInput, roomLabel: 'x'.repeat(101) }),
    ).toBe(false);
    expect(
      validateExplanationInput({ ...baseInput, roomLabel: 42 as unknown as string }),
    ).toBe(false);
  });

  it('rejects malformed or out-of-range times', () => {
    expect(validateExplanationInput({ ...baseInput, start: NaN })).toBe(false);
    expect(validateExplanationInput({ ...baseInput, start: 10.5 })).toBe(false);
    expect(validateExplanationInput({ ...baseInput, end: -1 })).toBe(false);
    expect(validateExplanationInput({ ...baseInput, end: 1441 })).toBe(false);
    expect(validateExplanationInput({ ...baseInput, start: '600' as unknown as number })).toBe(false);
  });

  it('rejects unknown reason codes and non-boolean availability', () => {
    expect(
      validateExplanationInput({ ...baseInput, reasonCode: 'hacked' as never }),
    ).toBe(false);
    expect(
      validateExplanationInput({ ...baseInput, isAvailable: 'yes' as unknown as boolean }),
    ).toBe(false);
  });
});

describe('fallbackExplanation', () => {
  it('uses the reason code deterministically for each failure kind', () => {
    expect(fallbackExplanation(baseInput)).toBe(
      'Room A-101 from 10:00 to 11:00 is unavailable: it overlaps an existing booking.',
    );
    expect(
      fallbackExplanation({ ...baseInput, reasonCode: 'blocked' }),
    ).toContain('currently blocked');
    expect(
      fallbackExplanation({ ...baseInput, reasonCode: 'too-long' }),
    ).toContain('120-minute maximum');
    expect(
      fallbackExplanation({ ...baseInput, reasonCode: 'past-time' }),
    ).toContain('after the current time');
    expect(
      fallbackExplanation({ ...baseInput, reasonCode: 'invalid-order' }),
    ).toContain('after the start time');
    expect(
      fallbackExplanation({
        ...baseInput,
        isAvailable: true,
        reasonCode: 'available',
      }),
    ).toContain('is free');
  });

  it('returns understandable feedback for a 121-minute request (too-long)', () => {
    const text = fallbackExplanation({
      ...baseInput,
      start: 600,
      end: 721,
      isAvailable: false,
      reasonCode: 'too-long',
    });
    expect(text).toContain('121 min');
    expect(text).toContain('120-minute maximum');
    expect(validateOutput(text)).toBe(true);
  });

  it('stays within two sentences', () => {
    expect(validateOutput(fallbackExplanation(baseInput))).toBe(true);
  });
});

describe('validateOutput', () => {
  it('accepts strings up to two sentences and 200 characters', () => {
    expect(validateOutput('One sentence.')).toBe(true);
    expect(validateOutput('First sentence. Second sentence.')).toBe(true);
    expect(validateOutput('a'.repeat(200))).toBe(true);
  });

  it('rejects empty, overly long, or three-sentence output', () => {
    expect(validateOutput('   ')).toBe(false);
    expect(validateOutput('a'.repeat(201))).toBe(false);
    expect(validateOutput('One. Two. Three.')).toBe(false);
    expect(validateOutput(42 as unknown as string)).toBe(false);
  });
});

describe('explainWithMockLlm', () => {
  it('returns an explanation built from structured input', async () => {
    const response = await explainWithMockLlm(baseInput);
    expect(response.ok).toBe(true);
    if (response.ok) {
      expect(response.explanation).toContain('Room A-101');
      expect(response.explanation).toContain('10:00');
    }
  });

  it('returns the fallback explanation with a failure note on timeout, api-error, and missing-key', async () => {
    const expected = fallbackExplanation(baseInput);
    for (const failure of ['timeout', 'api-error', 'missing-key'] as const) {
      const response = await explainWithMockLlm(baseInput, failure);
      expect(response.ok).toBe(false);
      if (!response.ok) expect(response.error).toBe(failure);
    }
    expect(fallbackExplanation(baseInput)).toBe(expected);
  });

  it('rejects invalid input without throwing', async () => {
    const bad = { ...baseInput, roomLabel: '' };
    const response = await explainWithMockLlm(bad);
    expect(response.ok).toBe(false);
  });
});