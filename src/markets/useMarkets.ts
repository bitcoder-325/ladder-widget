import { useEffect } from 'react';
import { marketStore, type WSMessage } from '../store';

const WS_URL = 'ws://localhost:4000';

let wsInstance: WebSocket | null = null;

export function connectMarketsWS() {
  if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
    return () => wsInstance?.close();
  }

  const ws = new WebSocket(WS_URL);
  wsInstance = ws;

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data) as WSMessage;
    if (msg.type === 'snapshot') {
      marketStore.getState().applySnapshot(msg.data);
    } else if (msg.type === 'update') {
      marketStore.getState().applyUpdates(msg.data);
    }
  };

  ws.onerror = () => {
    console.error('[markets] WebSocket error');
  };

  ws.onclose = () => {
    console.warn('[markets] WebSocket closed');
    wsInstance = null;
  };

  return () => {
    ws.close();
    wsInstance = null;
  };
}

/**
 * Hook to establish the markets WebSocket connection.
 * Can be used from any component; the underlying ws is kept as a singleton.
 */
export function useMarketsConnection() {
  useEffect(() => {
    const disconnect = connectMarketsWS();
    return disconnect;
  }, []);
}

