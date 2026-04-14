/** @returns {boolean} true si le bridge IPC projets est disponible (mode Electron) */
export function isFsStorageAvailable() {
  return Boolean(window.arduinoKids?.projects);
}

export async function listProjectsFs() {
  const payload = await window.arduinoKids.projects.list();
  if (!payload.ok) throw new Error(payload.error);
  return payload.projects;
}

export async function saveProjectFs(name, xml) {
  const payload = await window.arduinoKids.projects.save(name, xml);
  if (!payload.ok) throw new Error(payload.error);
}

export async function deleteProjectFs(id) {
  const payload = await window.arduinoKids.projects.delete(id);
  if (!payload.ok) throw new Error(payload.error);
}
