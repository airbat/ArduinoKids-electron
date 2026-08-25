import { Cpu, RefreshCw } from 'lucide-react';
import { memo } from 'react';
import {
  ARDUINOKIDS_BOARDS,
  boardPortAddress,
  preferredArduinoKidsFqbn,
} from '../utils/boardList';

function BoardPanel({
  fqbn,
  onFqbnChange,
  port,
  boards,
  status,
  detecting,
  onDetect,
  onSelectBoard,
}) {
  return (
    <div className="tool-panel tool-panel--board">
      <p className="tool-panel-empty">
        Choisis la carte et le port utilisés ensuite par Série et Flash.
      </p>

      <div className="tool-panel-fields tool-panel-fields--stack">
        <label className="tool-field tool-field--full">
          <span className="tool-field-label">Carte ArduinoKids</span>
          <select
            className="tool-input"
            value={fqbn}
            onChange={(event) => onFqbnChange(event.target.value)}
            aria-label="Carte ArduinoKids"
            disabled={detecting}
          >
            {ARDUINOKIDS_BOARDS.map((board) => (
              <option key={board.fqbn} value={board.fqbn}>{board.name}</option>
            ))}
          </select>
        </label>
        <div className="tool-field-row">
          <button
            type="button"
            className="btn btn-toggle btn-compact"
            onClick={onDetect}
            disabled={detecting}
          >
            <RefreshCw size={16} aria-hidden />
            {detecting ? 'Détection…' : 'Détecter'}
          </button>
        </div>
      </div>

      {boards.length > 0 ? (
        <div className="tool-panel-boards tool-panel-boards--fill" aria-label="Cartes détectées">
          {boards.map((board) => {
            const address = boardPortAddress(board);
            const selected = address && address === port;
            return (
              <button
                key={address || preferredArduinoKidsFqbn(board) || JSON.stringify(board)}
                type="button"
                className={`board-chip${selected ? ' is-selected' : ''}`}
                onClick={() => onSelectBoard(board)}
                disabled={detecting}
                aria-pressed={selected}
              >
                <Cpu size={14} aria-hidden />
                <span>{address || 'port inconnu'}</span>
                <span className="board-chip-fqbn">{preferredArduinoKidsFqbn(board)}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="tool-panel-empty">
          Branche une carte Uno ou Nano, puis clique sur Détecter.
        </p>
      )}

      {status ? <div className="log-line">{status}</div> : null}

      {port ? (
        <p className="connection-badge is-on">
          Sélection : {fqbn} · {port}
        </p>
      ) : null}
    </div>
  );
}

export default memo(BoardPanel);
