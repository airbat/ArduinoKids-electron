import { STORAGE_KEY, listProjects } from './projects';

/** @returns {boolean} true si le bridge IPC projets est disponible (mode Electron) */
export function isFsStorageAvailable() {
  return Boolean(window.arduinoKids?.projects);
}

const MIGRATION_FLAG_KEY = 'arduinokids.projects.fsMigration.v1';

/**
 * Migre une seule fois les projets depuis localStorage vers le stockage FS (Electron).
 * Garantit qu'aucun projet n'est perdu si l'utilisateur reste sur la version web.
 * @returns {Promise<{migrated: number, skipped: boolean}>}
 */
export async function migrateLocalStorageToFs() {
  if (!isFsStorageAvailable()) return { migrated: 0, skipped: true };
  try {
    if (localStorage.getItem(MIGRATION_FLAG_KEY)) {
      return { migrated: 0, skipped: true };
    }
  } catch {
    return { migrated: 0, skipped: true };
  }

  const local = listProjects();
  if (!local.length) {
    try { localStorage.setItem(MIGRATION_FLAG_KEY, new Date().toISOString()); } catch { /* ignore */ }
    return { migrated: 0, skipped: false };
  }

  let migrated = 0;
  for (const project of local) {
    try {
      await saveProjectFs(project.name, project.xml);
      migrated += 1;
    } catch (error) {
      console.warn('Migration projet ignorée :', project.name, error?.message || error);
    }
  }

  try {
    localStorage.setItem(MIGRATION_FLAG_KEY, new Date().toISOString());
    // On laisse les données localStorage en place comme filet de secours.
    // (Elles peuvent être supprimées plus tard en allant dans les préférences.)
    void STORAGE_KEY;
  } catch { /* ignore */ }

  return { migrated, skipped: false };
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
