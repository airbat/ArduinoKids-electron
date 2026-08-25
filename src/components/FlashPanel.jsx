import { useState, memo } from 'react';
import { Cpu, RefreshCw, Upload } from 'lucide-react';
import { compileSketch, fetchBoards, uploadSketch } from '../api/flashApi';
import { asBoardList, boardFqbn, boardPortAddress } from '../utils/boardList';

function FlashPanel({ code }) {
  const [fqbn, setFqbn] = useState('arduino:avr:uno');
  const [port, setPort] = useState('');
  const [boards, setBoards] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isCompiling, setIsCompiling] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const busy = isCompiling || isUploading;
  const addLog = (line) => setLogs((prev) => [...prev.slice(-200), line]);

  const handleRefreshBoards = async () => {
    try {
      const payload = await fetchBoards();
      const list = asBoardList(payload.boards);
      setBoards(list);
      const firstPort = boardPortAddress(list[0]);
      if (firstPort) setPort((current) => current || firstPort);
      addLog(
        list.length === 0
          ? 'Aucune carte détectée'
          : `Cartes détectées : ${list.map((board) => boardPortAddress(board) || 'port inconnu').join(', ')}`,
      );
    } catch (error) {
      addLog(`[ERR] ${error.message}`);
    }
  };

  const handleCompile = async () => {
    setIsCompiling(true);
    try {
      const payload = await compileSketch({ sketch: code, fqbn });
      addLog('[OK] Compilation terminée');
      if (payload.stdout) addLog(payload.stdout);
      if (payload.stderr) addLog(payload.stderr);
    } catch (error) {
      addLog(`[ERR] ${error.message}`);
      if (error.stderr) addLog(error.stderr);
    } finally {
      setIsCompiling(false);
    }
  };

  const handleUpload = async () => {
    setIsUploading(true);
    try {
      const payload = await uploadSketch({ sketch: code, fqbn, port });
      addLog('[OK] Upload terminé');
      if (payload.stdout) addLog(payload.stdout);
      if (payload.stderr) addLog(payload.stderr);
    } catch (error) {
      addLog(`[ERR] ${error.message}`);
      if (error.stderr) addLog(error.stderr);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="tool-panel tool-panel--flash">
      <div className="tool-panel-fields tool-panel-fields--stack">
        <label className="tool-field tool-field--full">
          <span className="tool-field-label">Carte (FQBN)</span>
          <input
            className="tool-input"
            value={fqbn}
            onChange={(e) => setFqbn(e.target.value)}
            placeholder="arduino:avr:uno"
            aria-label="Identifiant de carte Arduino"
            disabled={busy}
          />
        </label>
        <label className="tool-field tool-field--full">
          <span className="tool-field-label">Port série</span>
          <div className="tool-field-row">
            <input
              className="tool-input"
              value={port}
              onChange={(e) => setPort(e.target.value)}
              placeholder="/dev/ttyUSB0"
              aria-label="Port série"
              disabled={busy}
            />
            <button
              type="button"
              className="btn btn-toggle btn-compact"
              onClick={handleRefreshBoards}
              disabled={busy}
            >
              <RefreshCw size={16} aria-hidden />
              Détecter
            </button>
          </div>
        </label>
      </div>

      {boards.length > 0 && (
        <div className="tool-panel-boards" aria-label="Cartes détectées">
          {boards.map((board) => (
            <button
              key={boardPortAddress(board) || boardFqbn(board) || JSON.stringify(board)}
              type="button"
              className="board-chip"
              onClick={() => {
                const address = boardPortAddress(board);
                const nextFqbn = boardFqbn(board);
                if (address) setPort(address);
                if (nextFqbn) setFqbn(nextFqbn);
              }}
              disabled={busy}
            >
              <Cpu size={14} aria-hidden />
              <span>{boardPortAddress(board) || 'port inconnu'}</span>
              <span className="board-chip-fqbn">{boardFqbn(board) || 'fqbn inconnu'}</span>
            </button>
          ))}
        </div>
      )}

      <div className="tool-panel-toolbar">
        <button type="button" className="btn btn-example btn-compact" onClick={handleCompile} disabled={busy}>
          {isCompiling ? 'Compilation…' : 'Compiler'}
        </button>
        <button type="button" className="btn btn-toggle btn-compact" onClick={handleUpload} disabled={busy || !port}>
          <Upload size={16} aria-hidden />
          {isUploading ? 'Upload…' : 'Uploader'}
        </button>
      </div>

      <div className="tool-panel-logs serial-logs" aria-live="polite">
        {logs.length === 0 ? (
          <p className="tool-panel-empty">Configure la carte et le port, puis compile ou uploade.</p>
        ) : (
          logs.map((line, index) => <div key={`log-${index}`} className="log-line">{line}</div>)
        )}
      </div>
    </div>
  );
}

export default memo(FlashPanel);
