import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BoardPanel from './BoardPanel';

describe('BoardPanel', () => {
  afterEach(() => {
    cleanup();
  });

  it('détecte et permet de sélectionner un port', () => {
    const onDetect = vi.fn();
    const onSelectBoard = vi.fn();
    const boards = [
      {
        port: { address: '/dev/ttyACM0' },
        matching_boards: [{ fqbn: 'arduino:avr:uno' }],
      },
    ];

    render(
      <BoardPanel
        fqbn="arduino:avr:uno"
        onFqbnChange={vi.fn()}
        port=""
        boards={boards}
        status="Cartes détectées : /dev/ttyACM0"
        detecting={false}
        onDetect={onDetect}
        onSelectBoard={onSelectBoard}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Détecter/i }));
    expect(onDetect).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /\/dev\/ttyACM0/ }));
    expect(onSelectBoard).toHaveBeenCalledWith(boards[0]);
  });

  it('marque le port sélectionné', () => {
    render(
      <BoardPanel
        fqbn="arduino:avr:uno"
        onFqbnChange={vi.fn()}
        port="/dev/ttyACM0"
        boards={[{ port: { address: '/dev/ttyACM0' }, matching_boards: [{ fqbn: 'arduino:avr:uno' }] }]}
        status=""
        detecting={false}
        onDetect={vi.fn()}
        onSelectBoard={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: /\/dev\/ttyACM0/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Sélection :/)).toHaveTextContent('/dev/ttyACM0');
  });
});
