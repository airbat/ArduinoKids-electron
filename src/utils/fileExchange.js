/**
 * Déclenche le téléchargement d'un Blob dans le navigateur.
 * @param {string} filename  Nom du fichier
 * @param {Blob} blob
 */
export function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
