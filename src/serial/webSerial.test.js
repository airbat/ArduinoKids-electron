import { describe, expect, it } from 'vitest';
import { WebSerialClient } from './webSerial';

describe('WebSerialClient', () => {
  it('signale API non supportee sans navigator.serial', () => {
    const client = new WebSerialClient();
    const original = navigator.serial;
    delete navigator.serial;
    expect(client.isSupported()).toBe(false);
    navigator.serial = original;
  });

  it('refuse ecriture si non connecte', async () => {
    const client = new WebSerialClient();
    await expect(client.writeLine('PING')).rejects.toThrow('Pas de port serie connecte');
  });
});
