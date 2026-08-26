const SERIAL_PERMISSION_HINT =
  'Impossible d’ouvrir le port USB : droits insuffisants. '
  + 'Sur Manjaro/Arch : sudo usermod -aG uucp $USER '
  + 'puis déconnexion complète (ou redémarrage). '
  + 'Sur Ubuntu/Debian : utilisez le groupe dialout à la place de uucp.';

export function explainCliError(message, stderr = '') {
  const blob = `${message}\n${stderr}`;
  if (/permission denied/i.test(blob) && /(\/dev\/tty|\/dev\/cu|COM\d)/i.test(blob)) {
    return SERIAL_PERMISSION_HINT;
  }
  if (/liblto_plugin/i.test(blob)) {
    return 'Le plugin LTO d’avr-gcc (liblto_plugin.so) est introuvable. '
      + 'Relance l’application : les liens du compilateur sont réparés au démarrage.';
  }
  return message;
}
