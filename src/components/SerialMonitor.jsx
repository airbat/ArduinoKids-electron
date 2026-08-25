import { useEffect, useMemo, useRef, useState, memo } from 'react';
import { Circle, Plug, PlugZap, Send, Trash2 } from 'lucide-react';
import {
  connectCliSerial,
  disconnectCliSerial,
  isCliSerialAvailable,
  subscribeCliSerial,
  writeCliSerial,
} from '../api/serialApi';
import { ALLOWED_BAUD_RATES, ALLOWED_EOL, webSerialClient } from '../serial/webSerial';

const EOL_CHOICES = [
  { value: 'LF', label: 'LF' },
  { value: 'CR', label: 'CR' },
  { value: 'CRLF', label: 'CRLF' },
  { value: 'NONE', label: 'Aucun' },
];

function SerialMonitor({ port = '', usbFilter = null }) {
  const [baudRate, setBaudRate] = useState(9600);
  const [eol, setEol] = useState('LF');
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [logs, setLogs] = useState([]);
  const [lineToSend, setLineToSend] = useState('');
  const connectingRef = useRef(false);

  const supported = useMemo(
    () => isCliSerialAvailable() || webSerialClient.isSupported(),
    [],
  );

  const addLog = (line) => setLogs((prev) => [...prev.slice(-300), line]);

  useEffect(() => {
    const cleanup = () => {
      if (isCliSerialAvailable()) {
        disconnectCliSerial().catch(() => {});
        return;
      }
      webSerialClient.disconnect().catch(() => {});
    };
    window.addEventListener('beforeunload', cleanup);
    return () => {
      window.removeEventListener('beforeunload', cleanup);
      cleanup();
    };
  }, []);

  useEffect(() => subscribeCliSerial((event) => {
    if (event.type === 'data') {
      setLogs((prev) => [...prev.slice(-300), `[RX] ${event.line}`]);
    }
    if (event.type === 'closed') setConnected(false);
  }), []);

  const handleConnect = async () => {
    if (connectingRef.current) return;
    connectingRef.current = true;
    setConnecting(true);
    try {
      if (isCliSerialAvailable()) {
        await connectCliSerial({ port, baudRate: Number(baudRate) });
      } else {
        await webSerialClient.connect({
          baudRate: Number(baudRate),
          onLine: (line) => addLog(`[RX] ${line}`),
          usbFilter,
        });
      }
      setConnected(true);
      addLog(port ? `Connecté au port série (${port})` : 'Connecté au port série');
    } catch (error) {
      addLog(`[ERR] ${error.message}`);
    } finally {
      connectingRef.current = false;
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      if (isCliSerialAvailable()) {
        await disconnectCliSerial();
      } else {
        await webSerialClient.disconnect();
      }
      addLog('Déconnecté');
    } catch (error) {
      addLog(`[ERR] Déconnexion : ${error.message}`);
    } finally {
      setConnected(false);
    }
  };

  const handleSend = async () => {
    if (!lineToSend.trim()) return;
    const suffix = ALLOWED_EOL[eol] ?? '\n';
    try {
      if (isCliSerialAvailable()) {
        await writeCliSerial(`${lineToSend}${suffix}`);
      } else {
        await webSerialClient.writeLine(lineToSend, suffix);
      }
      addLog(`[TX] ${lineToSend}`);
      setLineToSend('');
    } catch (error) {
      addLog(`[ERR] ${error.message}`);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSend();
    }
  };

  if (!supported) {
    return (
      <div className="tool-panel">
        <p className="tool-panel-empty">Port série indisponible. Lancez l’application Electron et choisissez une carte.</p>
      </div>
    );
  }

  return (
    <div className="tool-panel tool-panel--serial">
      <div className="tool-panel-toolbar">
        <div className={`connection-badge ${connected ? 'is-on' : ''}`}>
          <Circle size={8} fill="currentColor" aria-hidden />
          <span>{connected ? 'Connecté' : 'Déconnecté'}</span>
        </div>
        {!connected ? (
          <button type="button" className="btn btn-example btn-compact" onClick={handleConnect} disabled={!port || connecting}>
            <Plug size={16} aria-hidden />
            Connecter
          </button>
        ) : (
          <button type="button" className="btn btn-clear btn-compact" onClick={handleDisconnect}>
            <PlugZap size={16} aria-hidden />
            Déconnecter
          </button>
        )}
        <button
          type="button"
          className="btn btn-clear btn-compact btn-icon-only"
          onClick={() => setLogs([])}
          aria-label="Effacer le journal"
          title="Effacer le journal"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {port ? (
        <p className="connection-badge">Port : {port}</p>
      ) : (
        <p className="tool-panel-empty">Choisis une carte dans l’onglet Carte pour te connecter.</p>
      )}

      <div className="tool-panel-fields">
        <label className="tool-field">
          <span className="tool-field-label">Vitesse</span>
          <select
            id="serial-baud"
            value={baudRate}
            onChange={(e) => setBaudRate(Number(e.target.value))}
            className="tool-input"
            disabled={connected}
            aria-label="Vitesse de communication"
          >
            {ALLOWED_BAUD_RATES.map((rate) => (
              <option key={rate} value={rate}>{rate} bauds</option>
            ))}
          </select>
        </label>
        <label className="tool-field">
          <span className="tool-field-label">Fin de ligne</span>
          <select
            id="serial-eol"
            value={eol}
            onChange={(e) => setEol(e.target.value)}
            className="tool-input"
            aria-label="Caractère de fin de ligne"
          >
            {EOL_CHOICES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="tool-panel-logs serial-logs" aria-live="polite" aria-relevant="additions">
        {logs.length === 0 ? (
          <p className="tool-panel-empty">Aucun message. Connectez une carte pour lire le port série.</p>
        ) : (
          logs.map((line, index) => <div key={`${line}-${index}`} className="log-line">{line}</div>)
        )}
      </div>

      <div className="tool-panel-send">
        <input
          type="text"
          value={lineToSend}
          onChange={(e) => setLineToSend(e.target.value)}
          onKeyDown={handleKeyDown}
          className="tool-input"
          placeholder="Commande à envoyer…"
          aria-label="Commande à envoyer sur le port série"
          disabled={!connected}
        />
        <button
          type="button"
          className="btn btn-toggle btn-compact"
          onClick={handleSend}
          disabled={!connected || !lineToSend.trim()}
        >
          <Send size={16} aria-hidden />
          Envoyer
        </button>
      </div>
    </div>
  );
}

export default memo(SerialMonitor);
