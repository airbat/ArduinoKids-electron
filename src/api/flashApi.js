function requireBridge() {
  if (!window.arduinoKids?.flash) {
    throw new Error('Bridge Electron indisponible. Lancez l’application via Electron.');
  }
  return window.arduinoKids.flash;
}

function readBridgePayload(payload) {
  if (!payload || payload.ok === false) {
    const err = new Error(payload?.error || 'Erreur inconnue');
    if (payload?.stderr) err.stderr = payload.stderr;
    if (payload?.stdout) err.stdout = payload.stdout;
    throw err;
  }
  return payload;
}

export async function fetchBoards() {
  const flash = requireBridge();
  const payload = await flash.fetchBoards();
  return readBridgePayload(payload);
}

export async function compileSketch({ sketch, fqbn }) {
  const flash = requireBridge();
  const payload = await flash.compileSketch({ sketch, fqbn });
  return readBridgePayload(payload);
}

export async function uploadSketch({ sketch, fqbn, port }) {
  const flash = requireBridge();
  const payload = await flash.uploadSketch({ sketch, fqbn, port });
  return readBridgePayload(payload);
}
