import { useCallback, useEffect, useState } from 'react';
import { deleteProject, listProjects, saveProject } from '../storage/projects';
import {
  deleteProjectFs,
  isFsStorageAvailable,
  listProjectsFs,
  migrateLocalStorageToFs,
  saveProjectFs,
} from '../storage/projectsFs';

/**
 * Encapsule la lecture/écriture des projets utilisateur en abstrayant le
 * stockage sous-jacent (système de fichiers via IPC en mode Electron, sinon
 * `localStorage`). Réalise aussi une migration unique localStorage → FS au
 * premier chargement quand on tourne dans Electron.
 *
 * @returns {{
 *   projects: Array,
 *   refresh: () => Promise<void>,
 *   save: (name: string, xml: string) => Promise<void>,
 *   remove: (id: string) => Promise<void>,
 * }}
 */
export function useProjects() {
  const [projects, setProjects] = useState([]);

  const refresh = useCallback(async () => {
    if (isFsStorageAvailable()) {
      setProjects(await listProjectsFs());
    } else {
      setProjects(listProjects());
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (isFsStorageAvailable()) {
        try {
          await migrateLocalStorageToFs();
        } catch (error) {
          console.warn('Migration projets ignorée :', error?.message || error);
        }
        const list = await listProjectsFs();
        if (!cancelled) setProjects(list);
      } else if (!cancelled) {
        setProjects(listProjects());
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const save = useCallback(
    async (name, xml) => {
      if (isFsStorageAvailable()) {
        await saveProjectFs(name, xml);
      } else {
        saveProject(name, xml);
      }
      await refresh();
    },
    [refresh],
  );

  const remove = useCallback(
    async (id) => {
      if (isFsStorageAvailable()) {
        await deleteProjectFs(id);
      } else {
        deleteProject(id);
      }
      await refresh();
    },
    [refresh],
  );

  return { projects, refresh, save, remove };
}
