import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

/**
 * Vérifie le SHA256 d'un fichier.
 * @param {string} filePath  Chemin absolu
 * @param {string} expected  Hash SHA256 attendu (hex minuscules)
 */
export async function verifyBinarySha256(filePath, expected) {
  const buffer = await readFile(filePath);
  const actual = createHash('sha256').update(buffer).digest('hex');
  if (actual !== expected) {
    throw new Error(
      `Intégrité du binaire arduino-cli compromise.\n`
      + `Attendu : ${expected}\nObtenu : ${actual}\nFichier : ${filePath}`,
    );
  }
}
