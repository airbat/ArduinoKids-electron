import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../api/flashApi', () => ({
  compileSketch: vi.fn(),
  uploadSketch: vi.fn(),
}));

import FlashPanel from './FlashPanel';

describe('FlashPanel', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('Uploader est grisé tant qu’aucun port n’est sélectionné', () => {
    render(<FlashPanel code="void setup(){}" fqbn="arduino:avr:uno" port="" />);
    expect(screen.getByRole('button', { name: /Uploader/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Compiler/i })).toBeEnabled();
  });

  it('active Uploader quand un port est fourni par l’onglet Carte', () => {
    render(<FlashPanel code="void setup(){}" fqbn="arduino:avr:uno" port="/dev/ttyACM0" />);
    expect(screen.getByRole('button', { name: /Uploader/i })).toBeEnabled();
    expect(screen.getByText(/\/dev\/ttyACM0/)).toBeInTheDocument();
  });
});
