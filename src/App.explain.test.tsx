// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import App from './App';

vi.mock('./explanation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./explanation')>();
  return {
    ...actual,
    explainWithMockLlm: vi.fn(actual.explainWithMockLlm),
  };
});

import { explainWithMockLlm } from './explanation';

const mockedExplain = explainWithMockLlm as unknown as ReturnType<typeof vi.fn>;

function checkSlot700To760() {
  fireEvent.click(screen.getByRole('radio', { name: /A-101/ }));
  fireEvent.change(screen.getByLabelText('Start (min)'), { target: { value: '700' } });
  fireEvent.change(screen.getByLabelText('End (min)'), { target: { value: '760' } });
  fireEvent.click(screen.getByRole('button', { name: 'Check availability' }));
  expect(screen.getByText('Available')).not.toBeNull();
}

describe('explanation regression (App)', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('explains the checked slot, not edited raw inputs', async () => {
    render(<App />);
    checkSlot700To760();

    fireEvent.change(screen.getByLabelText('Start (min)'), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText('End (min)'), { target: { value: '150' } });
    fireEvent.click(screen.getByRole('button', { name: 'Explain availability' }));

    const card = await screen.findByText('Automatic explanation (mock)');
    const text = card.parentElement?.textContent ?? '';
    expect(text).not.toContain('01:40');
    expect(text).toContain('11:40');
  });

  it('shows fallback and ends loading when the adapter rejects', async () => {
    mockedExplain.mockRejectedValueOnce(new Error('adapter exploded'));

    render(<App />);
    checkSlot700To760();

    fireEvent.click(screen.getByRole('button', { name: 'Explain availability' }));

    await waitFor(() => {
      expect(screen.queryByText('Preparing explanation…')).toBeNull();
    });
    const card = await screen.findByText('Automatic explanation (mock)');
    const text = card.parentElement?.textContent ?? '';
    expect(text).toContain('11:40');
    expect(text).toContain('deterministic fallback');
  });

  it('re-enables Check availability after Reset during a pending explain', async () => {
    mockedExplain.mockReturnValueOnce(new Promise(() => {}));

    render(<App />);
    checkSlot700To760();

    fireEvent.click(screen.getByRole('button', { name: 'Explain availability' }));
    const checkButton = screen.getByRole('button', { name: 'Check availability' });
    await waitFor(() => {
      expect(checkButton).toHaveProperty('disabled', true);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(checkButton).toHaveProperty('disabled', false);
    expect(screen.queryByText('Preparing explanation…')).toBeNull();
  });
});
