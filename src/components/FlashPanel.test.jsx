import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchBoards } from '../api/flashApi';
import FlashPanel from './FlashPanel';

vi.mock('../api/flashApi', () => ({
  fetchBoards: vi.fn(),
  compileSketch: vi.fn(),
  uploadSketch: vi.fn(),
}));

describe('FlashPanel', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('Uploader est grisé tant qu’aucun port n’est sélectionné', () => {
    render(<FlashPanel code="void setup(){}" />);
    expect(screen.getByRole('button', { name: /Uploader/i })).toBeDisabled();
  });

  it('remplit le port et active Uploader après détection (JSON detected_ports)', async () => {
    fetchBoards.mockResolvedValue({
      ok: true,
      boards: {
        detected_ports: [
          {
            port: { address: '/dev/ttyACM0' },
            matching_boards: [{ fqbn: 'arduino:avr:uno' }],
          },
        ],
      },
    });

    render(<FlashPanel code="void setup(){}" />);
    fireEvent.click(screen.getByRole('button', { name: /Détecter/i }));

    await waitFor(() => {
      expect(screen.getByLabelText('Port série')).toHaveValue('/dev/ttyACM0');
    });
    expect(screen.getByRole('button', { name: /Uploader/i })).toBeEnabled();
  });

  it('active Uploader quand listBoards renvoie déjà un tableau de ports', async () => {
    fetchBoards.mockResolvedValue({
      ok: true,
      boards: [
        {
          port: { address: '/dev/ttyUSB0' },
          matching_boards: [{ fqbn: 'arduino:avr:uno' }],
        },
      ],
    });

    render(<FlashPanel code="void setup(){}" />);
    fireEvent.click(screen.getByRole('button', { name: /Détecter/i }));

    await waitFor(() => {
      expect(screen.getByLabelText('Port série')).toHaveValue('/dev/ttyUSB0');
    });
    expect(screen.getByRole('button', { name: /Uploader/i })).toBeEnabled();
  });
});
