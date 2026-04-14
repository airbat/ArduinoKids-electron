import { useMemo, useState, memo } from 'react';
import { webSerialClient } from '../serial/webSerial';

function SerialMonitor() {
  const [baudRate, setBaudRate] = useState(9600);
  const [connected, setConnected] = useState(false);
  const [logs, setLogs] = useState([]);
  const [lineToSend, setLineToSend] = useState('');

  const supported = useMemo(() => webSerialClient.isSupported(), []);

  const addLog = (line) => setLogs((prev) => [...prev.slice(-200), line]);

  const handleConnect = async () => {
    try {
      await webSerialClient.connect({
        baudRate: Number(baudRate),
        onLine: (line) => addLog(`[RX] ${line}`),
      });
      setConnected(true);
      addLog('Connecte au port serie');
    } catch (error) {
      addLog(`[ERR] ${error.message}`);
    }
  };

  const handleDisconnect = async () => {
    await webSerialClient.disconnect();
    setConnected(false);
    addLog('Deconnecte');
  };

  const handleSend = async () => {
    if (!lineToSend.trim()) return;
    try {
      await webSerialClient.writeLine(lineToSend);
      addLog(`[TX] ${lineToSend}`);
      setLineToSend('');
    } catch (error) {
      addLog(`[ERR] ${error.message}`);
    }
  };

  if (!supported) {
    return (
      <div className="serial-panel">
        <h3>Moniteur Serie</h3>
        <p className="modal-subtitle">Web Serial non supporte sur ce navigateur. Utilise Chromium.</p>
      </div>
    );
  }

  return (
    <div className="serial-panel">
      <h3>Moniteur Serie</h3>
      <div className="serial-toolbar">
        <input
          type="number"
          value={baudRate}
          onChange={(e) => setBaudRate(e.target.value)}
          className="serial-input"
        />
        {!connected ? (
          <button className="btn btn-example" onClick={handleConnect}>Connecter</button>
        ) : (
          <button className="btn btn-clear" onClick={handleDisconnect}>Deconnecter</button>
        )}
      </div>
      <div className="serial-logs">
        {logs.map((line, index) => <div key={`${line}-${index}`}>{line}</div>)}
      </div>
      <div className="serial-send">
        <input
          type="text"
          value={lineToSend}
          onChange={(e) => setLineToSend(e.target.value)}
          className="serial-input"
          placeholder="Commande a envoyer"
        />
        <button className="btn btn-toggle" onClick={handleSend}>Envoyer</button>
      </div>
    </div>
  );
}

export default memo(SerialMonitor);
