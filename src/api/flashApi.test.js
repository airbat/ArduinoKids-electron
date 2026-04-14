import { afterEach, describe, expect, it, vi } from 'vitest';
import { compileSketch, fetchBoards, uploadSketch } from './flashApi';

describe('flashApi', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete window.arduinoKids;
  });

  it('lit les cartes detectees', async () => {
    window.arduinoKids = {
      flash: {
        fetchBoards: vi.fn().mockResolvedValue({ ok: true, boards: [{ port: '/dev/ttyUSB0' }] }),
      },
    };

    const payload = await fetchBoards();
    expect(payload.boards).toHaveLength(1);
  });

  it('compile et upload via endpoints dedies', async () => {
    const compileMock = vi.fn().mockResolvedValue({ ok: true, stdout: 'compiled' });
    const uploadMock = vi.fn().mockResolvedValue({ ok: true, stdout: 'uploaded' });
    window.arduinoKids = {
      flash: {
        compileSketch: compileMock,
        uploadSketch: uploadMock,
      },
    };

    const compile = await compileSketch({ sketch: 'void setup(){}', fqbn: 'arduino:avr:uno' });
    const upload = await uploadSketch({ sketch: 'void setup(){}', fqbn: 'arduino:avr:uno', port: '/dev/ttyUSB0' });

    expect(compile.stdout).toContain('compiled');
    expect(upload.stdout).toContain('uploaded');
    expect(compileMock).toHaveBeenCalledTimes(1);
    expect(uploadMock).toHaveBeenCalledTimes(1);
  });
});
