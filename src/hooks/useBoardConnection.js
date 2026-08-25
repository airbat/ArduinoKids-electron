import { useCallback, useRef, useState } from 'react';
import { fetchBoards } from '../api/flashApi';
import {
  asBoardList,
  boardPortAddress,
  boardUsbFilter,
  DEFAULT_ARDUINOKIDS_FQBN,
  filterArduinoKidsBoards,
  preferredArduinoKidsFqbn,
} from '../utils/boardList';

export function useBoardConnection() {
  const [fqbn, setFqbn] = useState(DEFAULT_ARDUINOKIDS_FQBN);
  const [port, setPort] = useState('');
  const [usbFilter, setUsbFilter] = useState(null);
  const [boards, setBoards] = useState([]);
  const [status, setStatus] = useState('');
  const [detecting, setDetecting] = useState(false);
  const portRef = useRef(port);
  portRef.current = port;

  const detect = useCallback(async () => {
    setDetecting(true);
    try {
      const payload = await fetchBoards();
      const list = filterArduinoKidsBoards(asBoardList(payload.boards));
      setBoards(list);
      const first = list[0];
      const firstPort = boardPortAddress(first);
      if (!portRef.current && firstPort) {
        setPort(firstPort);
        setFqbn(preferredArduinoKidsFqbn(first));
        setUsbFilter(boardUsbFilter(first));
      }
      setStatus(
        list.length === 0
          ? 'Aucune carte ArduinoKids détectée'
          : `Cartes détectées : ${list.map((board) => boardPortAddress(board) || 'port inconnu').join(', ')}`,
      );
    } catch (error) {
      setStatus(`[ERR] ${error.message}`);
    } finally {
      setDetecting(false);
    }
  }, []);

  const selectBoard = useCallback((board) => {
    const address = boardPortAddress(board);
    if (address) setPort(address);
    setFqbn(preferredArduinoKidsFqbn(board));
    setUsbFilter(boardUsbFilter(board));
  }, []);

  return {
    fqbn,
    setFqbn,
    port,
    usbFilter,
    boards,
    status,
    detecting,
    detect,
    selectBoard,
  };
}
