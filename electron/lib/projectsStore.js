import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export const LIMITS = Object.freeze({
  MAX_NAME_LENGTH: 120,
  MAX_XML_BYTES: 512 * 1024,
  MAX_PROJECTS: 100,
});

function sanitizeName(rawName) {
  if (typeof rawName !== 'string') {
    throw new Error('Nom de projet requis');
  }
  // eslint-disable-next-line no-control-regex
  const name = rawName.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (!name) throw new Error('Nom de projet requis');
  if (name.length > LIMITS.MAX_NAME_LENGTH) {
    throw new Error(`Nom trop long (max ${LIMITS.MAX_NAME_LENGTH} caractères)`);
  }
  return name;
}

function sanitizeXml(rawXml) {
  if (typeof rawXml !== 'string') throw new Error('XML requis');
  const xml = rawXml.trim();
  if (!xml) throw new Error('XML requis');
  if (Buffer.byteLength(xml, 'utf8') > LIMITS.MAX_XML_BYTES) {
    throw new Error(`XML trop volumineux (max ${Math.floor(LIMITS.MAX_XML_BYTES / 1024)} Ko)`);
  }
  if (/<!DOCTYPE/i.test(xml) || /<!ENTITY/i.test(xml)) {
    throw new Error('XML invalide : DOCTYPE/ENTITY interdits');
  }
  if (!/^<xml[\s>]/i.test(xml)) {
    throw new Error('XML invalide : doit commencer par <xml>');
  }
  return xml;
}

export function createProjectsStore({ userDataDir }) {
  const filePath = path.join(userDataDir, 'arduinokids-projects.json');
  const tmpPath = `${filePath}.tmp`;

  async function readAll() {
    try {
      const raw = await readFile(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async function writeAll(projects) {
    await mkdir(path.dirname(filePath), { recursive: true });
    const payload = JSON.stringify(projects, null, 2);
    await writeFile(tmpPath, payload, { encoding: 'utf8', mode: 0o600 });
    try {
      await rename(tmpPath, filePath);
    } catch (error) {
      try { await unlink(tmpPath); } catch { /* ignore */ }
      throw error;
    }
  }

  async function list() {
    return readAll();
  }

  async function save({ name, xml }) {
    const cleanName = sanitizeName(name);
    const cleanXml = sanitizeXml(xml);
    const projects = await readAll();
    const now = new Date().toISOString();

    const existing = projects.find((p) => p && p.name === cleanName);
    if (existing) {
      existing.xml = cleanXml;
      existing.updatedAt = now;
    } else {
      if (projects.length >= LIMITS.MAX_PROJECTS) {
        throw new Error(`Trop de projets sauvegardés (max ${LIMITS.MAX_PROJECTS})`);
      }
      projects.unshift({
        id: `project-${Date.now()}-${randomUUID().slice(0, 8)}`,
        name: cleanName,
        xml: cleanXml,
        createdAt: now,
        updatedAt: now,
        version: 1,
      });
    }
    await writeAll(projects);
    return { ok: true };
  }

  async function remove({ id }) {
    if (typeof id !== 'string' || !id) throw new Error('id requis');
    const projects = (await readAll()).filter((p) => p && p.id !== id);
    await writeAll(projects);
    return { ok: true };
  }

  return { list, save, remove };
}
