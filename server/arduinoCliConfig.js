export function yamlQuotePath(filePath) {
  if (typeof filePath !== 'string' || !filePath) {
    throw new Error('Chemin Arduino CLI invalide');
  }
  return /[:#\s]/.test(filePath) ? JSON.stringify(filePath) : filePath;
}

export function arduinoCliYaml({ dataDir, userDir, downloadsDir }) {
  return [
    'directories:',
    `  data: ${yamlQuotePath(dataDir)}`,
    `  user: ${yamlQuotePath(userDir)}`,
    `  downloads: ${yamlQuotePath(downloadsDir)}`,
    '',
  ].join('\n');
}
