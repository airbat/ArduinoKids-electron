import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SerialMonitor from './SerialMonitor';

vi.mock('../serial/webSerial', async () => {
  const actual = await vi.importActual('../serial/webSerial');
  return {
    ...actual,
    webSerialClient: {
      isSupported: () => true,
      connect: vi.fn(async () => {}),
      disconnect: vi.fn(async () => {}),
      writeLine: vi.fn(async () => {}),
    },
  };
});

describe('SerialMonitor', () => {
  afterEach(() => {
    cleanup();
  });

  it('désactive Connecter tant qu’aucune carte n’est choisie', () => {
    render(<SerialMonitor port="" usbFilter={null} />);
    expect(screen.getByRole('button', { name: /Connecter/i })).toBeDisabled();
    expect(screen.getByText(/onglet Carte/)).toBeInTheDocument();
  });

  it('active Connecter quand un port est fourni', () => {
    render(<SerialMonitor port="/dev/ttyACM0" usbFilter={{ usbVendorId: 0x2341 }} />);
    expect(screen.getByRole('button', { name: /Connecter/i })).toBeEnabled();
    expect(screen.getByText(/\/dev\/ttyACM0/)).toBeInTheDocument();
  });
});
