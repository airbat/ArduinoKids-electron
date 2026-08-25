/**
 * Normalise la sortie JSON de `arduino-cli board list`.
 * Depuis arduino-cli 0.36, le tableau est wrappé sous `detected_ports`.
 */
export function asBoardList(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.detected_ports)) return parsed.detected_ports;
  return [];
}

export function boardPortAddress(board) {
  if (!board) return '';
  if (typeof board.port === 'string') return board.port;
  return board.port?.address || '';
}

export function boardFqbn(board) {
  return board?.matching_boards?.[0]?.fqbn || '';
}
