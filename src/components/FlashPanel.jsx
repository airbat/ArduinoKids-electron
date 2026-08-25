import { useState, memo } from 'react';
import { Upload } from 'lucide-react';
import { compileSketch, uploadSketch } from '../api/flashApi';

function FlashPanel({ code, fqbn, port }) {
  const [logs, setLogs] = useState([]);
  const [isCompiling, setIsCompiling] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const busy = isCompiling || isUploading;
  const addLog = (line) => setLogs((prev) => [...prev.slice(-200), line]);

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
      {port ? (
        <p className="connection-badge is-on">
          Carte : {fqbn} · {port}
        </p>
      ) : (
        <p className="tool-panel-empty">
          Choisis une carte dans l’onglet Carte pour uploader. La compilation reste possible.
        </p>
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
          <p className="tool-panel-empty">Compile ou uploade le programme généré.</p>
        ) : (
          logs.map((line, index) => <div key={`log-${index}`} className="log-line">{line}</div>)
        )}
      </div>
    </div>
  );
}

export default memo(FlashPanel);
