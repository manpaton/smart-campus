// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import App from './App';

describe('room selection flow', () => {
  afterEach(cleanup);

  it('reveals the time form only after a room is selected', () => {
    render(<App />);

    expect(screen.queryByLabelText('Start (min)')).toBeNull();
    expect(screen.queryByLabelText('End (min)')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Check availability' })).toBeNull();

    fireEvent.click(screen.getByRole('radio', { name: /A-101/ }));

    expect(screen.getByLabelText('Start (min)')).not.toBeNull();
    expect(screen.getByLabelText('End (min)')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Check availability' })).not.toBeNull();
  });
});
