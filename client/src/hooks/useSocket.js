import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
const INITIAL_METRICS = { activeUsers: 0, activePages: [], recentEvents: [] };

// Module-level singleton so all hook consumers share one connection
let socket = null;
let refCount = 0;
let latestMetrics = INITIAL_METRICS;
let latestConnected = false;
const metricListeners = new Set();
const connListeners = new Set();

const getSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    socket.on('connect', () => {
      socket.emit('subscribe:live');
      latestConnected = true;
      connListeners.forEach((fn) => fn(true));
    });

    socket.on('disconnect', () => {
      latestConnected = false;
      connListeners.forEach((fn) => fn(false));
    });

    socket.on('live:metrics', (data) => {
      latestMetrics = data;
      metricListeners.forEach((fn) => fn(data));
    });
  }
  return socket;
};

const releaseSocket = () => {
  refCount -= 1;
  if (refCount === 0 && socket) {
    socket.emit('unsubscribe:live');
    socket.disconnect();
    socket = null;
    latestMetrics = INITIAL_METRICS;
    latestConnected = false;
  }
};

/**
 * Returns live metrics and connection status from the shared Socket.io connection.
 *
 * @returns {{ liveMetrics: object, isConnected: boolean }}
 */
export const useSocket = () => {
  const [liveMetrics, setLiveMetrics] = useState(latestMetrics);
  const [isConnected, setIsConnected] = useState(latestConnected);

  useEffect(() => {
    refCount += 1;
    getSocket();

    metricListeners.add(setLiveMetrics);
    connListeners.add(setIsConnected);

    // Sync with current state in case socket already connected
    setIsConnected(latestConnected);
    setLiveMetrics(latestMetrics);

    return () => {
      metricListeners.delete(setLiveMetrics);
      connListeners.delete(setIsConnected);
      releaseSocket();
    };
  }, []);

  return { liveMetrics, isConnected };
};
