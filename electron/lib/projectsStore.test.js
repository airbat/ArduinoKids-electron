import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { LIMITS, createProjectsStore } from './projectsStore.js';

async function makeStoreDir() {
  return mkdtemp(path.join(tmpdir(), 'arduinokids-test-'));
}

const XML_SAMPLE = '<xml xmlns="https://developers.google.com/blockly/xml"><block type="arduino_setup_loop"/></xml>';

describe('projectsStore', () => {
  let dir;
  let store;

  beforeEach(async () => {
    dir = await makeStoreDir();
    store = createProjectsStore({ userDataDir: dir });
  });

  it('save puis list retourne le projet normalisé', async () => {
    await store.save({ name: 'Mon projet', xml: XML_SAMPLE });
    const list = await store.list();
    expect(list).toHaveLength(1);
    expect(list[0].name).toBe('Mon projet');
    expect(list[0].xml).toContain('arduino_setup_loop');
    expect(list[0].id).toMatch(/^project-/);
  });

  it('écriture atomique : pas de fichier .tmp qui traîne', async () => {
    await store.save({ name: 'A', xml: XML_SAMPLE });
    await expect(
      readFile(path.join(dir, 'arduinokids-projects.json.tmp'), 'utf8'),
    ).rejects.toThrow();
  });

  it('met à jour un projet existant par nom', async () => {
    await store.save({ name: 'N', xml: XML_SAMPLE });
    await store.save({ name: 'N', xml: '<xml><block type="wait_ms"/></xml>' });
    const list = await store.list();
    expect(list).toHaveLength(1);
    expect(list[0].xml).toContain('wait_ms');
  });

  it('rejette un nom vide ou blanc', async () => {
    await expect(store.save({ name: '   ', xml: XML_SAMPLE })).rejects.toThrow(/requis/);
    await expect(store.save({ name: 123, xml: XML_SAMPLE })).rejects.toThrow(/requis/);
  });

  it('borne la longueur du nom', async () => {
    const longName = 'x'.repeat(LIMITS.MAX_NAME_LENGTH + 1);
    await expect(store.save({ name: longName, xml: XML_SAMPLE })).rejects.toThrow(/trop long/);
  });

  it('strip les caractères de contrôle du nom', async () => {
    await store.save({ name: 'Nom\u0000pourri', xml: XML_SAMPLE });
    const list = await store.list();
    expect(list[0].name).toBe('Nompourri');
  });

  it('rejette XML trop volumineux', async () => {
    const bigXml = `<xml>${'a'.repeat(LIMITS.MAX_XML_BYTES + 10)}</xml>`;
    await expect(store.save({ name: 'n', xml: bigXml })).rejects.toThrow(/volumineux/);
  });

  it('rejette XML sans balise racine <xml>', async () => {
    await expect(store.save({ name: 'n', xml: '<html></html>' })).rejects.toThrow(/XML invalide/);
  });

  it('rejette XML avec DOCTYPE ou ENTITY', async () => {
    const withDoctype = '<!DOCTYPE xml><xml></xml>';
    await expect(store.save({ name: 'n', xml: withDoctype })).rejects.toThrow(/DOCTYPE/);
    const withEntity = '<xml><!ENTITY x "y"></xml>';
    await expect(store.save({ name: 'm', xml: withEntity })).rejects.toThrow(/DOCTYPE|ENTITY/);
  });

  it('applique la limite du nombre de projets', async () => {
    // Pré-remplir le fichier avec MAX_PROJECTS projets artificiels
    const packed = Array.from({ length: LIMITS.MAX_PROJECTS }, (_, i) => ({
      id: `p-${i}`,
      name: `p${i}`,
      xml: XML_SAMPLE,
      createdAt: 'x',
      updatedAt: 'x',
      version: 1,
    }));
    await writeFile(path.join(dir, 'arduinokids-projects.json'), JSON.stringify(packed), 'utf8');
    await expect(store.save({ name: 'nouveau', xml: XML_SAMPLE })).rejects.toThrow(/Trop de projets/);
  });

  it('remove rejette un id non-string', async () => {
    await expect(store.remove({ id: 42 })).rejects.toThrow(/id requis/);
    await expect(store.remove({ id: '' })).rejects.toThrow(/id requis/);
  });

  it('remove supprime le projet demandé', async () => {
    await store.save({ name: 'A', xml: XML_SAMPLE });
    const [{ id }] = await store.list();
    await store.remove({ id });
    expect(await store.list()).toHaveLength(0);
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  });
});
