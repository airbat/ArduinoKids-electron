import { beforeEach, describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  deleteProject,
  exportProjectPayload,
  importProjectPayload,
  listProjects,
  saveProject,
} from './projects';

const XML_SAMPLE = '<xml><block type="arduino_setup_loop"></block></xml>';

describe('project storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('sauvegarde et liste un projet', () => {
    saveProject('Mon test', XML_SAMPLE);
    const projects = listProjects();
    expect(projects).toHaveLength(1);
    expect(projects[0].name).toBe('Mon test');
    expect(projects[0].xml).toBe(XML_SAMPLE);
  });

  it('met a jour un projet existant par nom', () => {
    saveProject('Mon test', XML_SAMPLE);
    saveProject('Mon test', '<xml><block type="wait_ms"></block></xml>');
    const projects = listProjects();
    expect(projects).toHaveLength(1);
    expect(projects[0].xml).toContain('wait_ms');
  });

  it('importe un payload JSON exporte', () => {
    const saved = saveProject('Base', XML_SAMPLE);
    const exported = exportProjectPayload(saved);
    localStorage.removeItem(STORAGE_KEY);

    importProjectPayload(JSON.stringify(exported));
    const projects = listProjects();
    expect(projects).toHaveLength(1);
    expect(projects[0].name).toBe('Base');
  });

  it('supprime un projet', () => {
    const p = saveProject('A', XML_SAMPLE);
    deleteProject(p.id);
    expect(listProjects()).toHaveLength(0);
  });

  it('importe un fichier ino en XML Blockly', () => {
    const ino = `
      void setup() {
        pinMode(13, OUTPUT);
      }
      void loop() {
        digitalWrite(13, HIGH);
        delay(200);
      }
    `;
    const imported = importProjectPayload(ino, { fileName: 'blink.ino' });
    expect(imported.name).toBe('blink');
    expect(imported.xml).toContain('type="arduino_setup_loop"');
    expect(imported.xml).toContain('type="pin_mode"');
    expect(imported.xml).toContain('type="digital_write"');
    expect(imported.importReport).toBeTruthy();
    expect(imported.importReport.nativeBlocks).toBeGreaterThan(0);
  });
});
