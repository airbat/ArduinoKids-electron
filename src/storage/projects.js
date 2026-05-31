import { inoToBlocklyImport, looksLikeIno } from '../importers/inoToBlocks';

export const STORAGE_KEY = 'arduinokids.projects.v1';
const CURRENT_VERSION = 1;
export const MAX_PROJECT_NAME_LENGTH = 80;

function sanitizeProjectName(rawName) {
  if (typeof rawName !== 'string') return 'Projet sans nom';
  // eslint-disable-next-line no-control-regex
  const cleaned = rawName.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (!cleaned) return 'Projet sans nom';
  return cleaned.length > MAX_PROJECT_NAME_LENGTH
    ? cleaned.slice(0, MAX_PROJECT_NAME_LENGTH)
    : cleaned;
}

function nowIso() {
  return new Date().toISOString();
}

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function normalizeProject(project) {
  if (!project || typeof project !== 'object') return null;
  if (typeof project.xml !== 'string' || !project.xml.trim()) return null;

  return {
    version: CURRENT_VERSION,
    id: project.id || `project-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: sanitizeProjectName(project.name),
    xml: project.xml,
    createdAt: project.createdAt || nowIso(),
    updatedAt: project.updatedAt || nowIso(),
  };
}

export function listProjects() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const parsed = safeParse(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed.map(normalizeProject).filter(Boolean);
}

function writeProjects(projects) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

export function saveProject(name, xml) {
  const projects = listProjects();
  const cleanName = sanitizeProjectName(name);

  const existing = projects.find((p) => p.name === cleanName);
  if (existing) {
    existing.xml = xml;
    existing.updatedAt = nowIso();
    writeProjects(projects);
    return existing;
  }

  const project = normalizeProject({
    version: CURRENT_VERSION,
    name: cleanName,
    xml,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });
  projects.unshift(project);
  writeProjects(projects);
  return project;
}

export function deleteProject(projectId) {
  const projects = listProjects().filter((p) => p.id !== projectId);
  writeProjects(projects);
}

export function exportProjectPayload(project) {
  const normalized = normalizeProject(project);
  return {
    ...normalized,
    exportedAt: nowIso(),
  };
}

export function importProjectPayload(payload, options = {}) {
  if (typeof payload === 'string') {
    const fileName = options.fileName || '';
    // Accept direct Blockly XML import.
    const xmlOnly = payload.trim();
    if (xmlOnly.startsWith('<xml')) {
      return saveProject('Projet importe', xmlOnly);
    }

    const isInoFile = fileName.toLowerCase().endsWith('.ino');
    if (isInoFile || looksLikeIno(payload)) {
      const conversion = inoToBlocklyImport(payload);
      const importedName = isInoFile ? fileName.replace(/\.ino$/i, '') : 'Sketch importe';
      const saved = saveProject(importedName || 'Sketch importe', conversion.xml);
      return { ...saved, importReport: conversion.report };
    }

    const parsed = safeParse(payload);
    if (!parsed) {
      throw new Error('Format de projet invalide');
    }
    return importProjectPayload(parsed, options);
  }

  const normalized = normalizeProject(payload);
  if (!normalized) {
    throw new Error('Projet invalide: xml manquant');
  }
  return saveProject(normalized.name, normalized.xml);
}
