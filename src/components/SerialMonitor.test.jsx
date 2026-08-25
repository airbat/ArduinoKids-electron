import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { webSerialClient } from '../serial/webSerial';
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
    delete window.arduinoKids;
    webSerialClient.connect.mockClear();
  });

  it('désactive Connecter tant qu’aucune carte n’est choisie', () => {
    render(<SerialMonitor port="" usbFilter={null} />);
    expect(screen.getByRole('button', { name: 'Connecter' })).toBeDisabled();
    expect(screen.getByText(/onglet Carte/)).toBeInTheDocument();
  });

  it('active Connecter quand un port est fourni', () => {
    render(<SerialMonitor port="/dev/ttyACM0" usbFilter={{ usbVendorId: 0x2341 }} />);
    expect(screen.getByRole('button', { name: 'Connecter' })).toBeEnabled();
    expect(screen.getByText(/\/dev\/ttyACM0/)).toBeInTheDocument();
  });

  it('connecte via arduino-cli quand le bridge Electron est présent', async () => {
    window.arduinoKids = {
      serial: {
        connect: vi.fn().mockResolvedValue({ ok: true }),
        write: vi.fn().mockResolvedValue({ ok: true }),
        disconnect: vi.fn().mockResolvedValue({ ok: true }),
        onEvent: vi.fn(() => () => {}),
      },
    };
    render(<SerialMonitor port="/dev/ttyACM0" usbFilter={null} />);
    fireEvent.click(screen.getByRole('button', { name: 'Connecter' }));
    await waitFor(() => {
      expect(window.arduinoKids.serial.connect).toHaveBeenCalledWith({
        port: '/dev/ttyACM0',
        baudRate: 9600,
      });
    });
    expect(webSerialClient.connect).not.toHaveBeenCalled();
    expect(await screen.findByText(/Connecté au port série/)).toBeInTheDocument();
  });

  it('n’enchaîne pas deux connexions sur un double clic', async () => {
    let resolveConnect;
    window.arduinoKids = {
      serial: {
        connect: vi.fn(() => new Promise((resolve) => {
          resolveConnect = resolve;
        })),
        disconnect: vi.fn().mockResolvedValue({ ok: true }),
        onEvent: vi.fn(() => () => {}),
      },
    };
    render(<SerialMonitor port="/dev/ttyACM0" usbFilter={null} />);
    const button = screen.getByRole('button', { name: 'Connecter' });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(window.arduinoKids.serial.connect).toHaveBeenCalledTimes(1);
    resolveConnect({ ok: true });
    expect(await screen.findByRole('button', { name: 'Déconnecter' })).toBeInTheDocument();
  });

  it('repasse en déconnecté si le bridge échoue à la déconnexion', async () => {
    window.arduinoKids = {
      serial: {
        connect: vi.fn().mockResolvedValue({ ok: true }),
        disconnect: vi.fn().mockResolvedValue({ ok: false, error: 'boom' }),
        onEvent: vi.fn(() => () => {}),
      },
    };
    render(<SerialMonitor port="/dev/ttyACM0" usbFilter={null} />);
    fireEvent.click(screen.getByRole('button', { name: 'Connecter' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Déconnecter' }));
    expect(await screen.findByRole('button', { name: 'Connecter' })).toBeInTheDocument();
    expect(screen.getByText(/ERR/)).toBeInTheDocument();
  });
});
