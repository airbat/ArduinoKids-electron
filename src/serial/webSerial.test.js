import { describe, expect, it } from 'vitest';
import { pickGrantedSerialPort, WebSerialClient } from './webSerial';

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

  it('choisit le port déjà autorisé qui correspond au filtre USB', () => {
    const uno = { getInfo: () => ({ usbVendorId: 0x2341, usbProductId: 0x0043 }) };
    const other = { getInfo: () => ({ usbVendorId: 0x1a86, usbProductId: 0x7523 }) };
    expect(pickGrantedSerialPort([other, uno], { usbVendorId: 0x2341, usbProductId: 0x0043 })).toBe(uno);
    expect(pickGrantedSerialPort([uno], null)).toBe(uno);
    expect(pickGrantedSerialPort([uno, other], null)).toBeNull();
  });
});
