import { useState, memo } from 'react';
import { compileSketch, fetchBoards, uploadSketch } from '../api/flashApi';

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
      const list = payload.boards || [];
      setBoards(list);
      if (!port && list[0]?.port?.address) setPort(list[0].port.address);
      addLog('Cartes détectées mises à jour');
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
    <div className="serial-panel">
      <h3>Flash Arduino</h3>
      <div className="serial-toolbar">
        <input
          className="serial-input"
          value={fqbn}
          onChange={(e) => setFqbn(e.target.value)}
          placeholder="FQBN ex: arduino:avr:uno"
        />
      </div>
      <div className="serial-toolbar">
        <input
          className="serial-input"
          value={port}
          onChange={(e) => setPort(e.target.value)}
          placeholder="Port ex: /dev/ttyUSB0"
        />
        <button type="button" className="btn btn-toggle" onClick={handleRefreshBoards} disabled={busy}>
          Détecter
        </button>
      </div>
      {boards.length > 0 && (
        <div className="serial-logs">
          {boards.map((board) => (
            <div key={board.port?.address ?? board.matching_boards?.[0]?.fqbn ?? JSON.stringify(board)}>
              {board.port?.address || 'port inconnu'} — {board.matching_boards?.[0]?.fqbn || 'fqbn inconnu'}
            </div>
          ))}
        </div>
      )}
      <div className="serial-toolbar">
        <button type="button" className="btn btn-example" onClick={handleCompile} disabled={busy}>
          {isCompiling ? 'Compilation...' : 'Compiler'}
        </button>
        <button type="button" className="btn btn-clear" onClick={handleUpload} disabled={busy}>
          {isUploading ? 'Upload...' : 'Uploader'}
        </button>
      </div>
      <div className="serial-logs">
        {logs.map((line, index) => <div key={`log-${index}`}>{line}</div>)}
      </div>
    </div>
  );
}

export default memo(FlashPanel);
