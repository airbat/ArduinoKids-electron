function requireSerialBridge() {
  if (!window.arduinoKids?.serial) {
    throw new Error('Bridge Electron indisponible. Lancez l’application via Electron.');
  }
  return window.arduinoKids.serial;
}

function readBridgePayload(payload) {
  if (!payload || payload.ok === false) {
    throw new Error(payload?.error || 'Erreur inconnue');
  }
  return payload;
}

export function isCliSerialAvailable() {
  return typeof window !== 'undefined' && !!window.arduinoKids?.serial?.connect;
}

export async function connectCliSerial({ port, baudRate }) {
  const serial = requireSerialBridge();
  return readBridgePayload(await serial.connect({ port, baudRate }));
}

export async function writeCliSerial(text) {
  const serial = requireSerialBridge();
  return readBridgePayload(await serial.write(text));
}

export async function disconnectCliSerial() {
  const serial = requireSerialBridge();
  return readBridgePayload(await serial.disconnect());
}

export function subscribeCliSerial(handler) {
  const serial = window.arduinoKids?.serial;
  if (!serial?.onEvent) return () => {};
  return serial.onEvent(handler);
}
