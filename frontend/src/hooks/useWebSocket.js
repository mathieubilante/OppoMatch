import { useState, useEffect, useRef, useCallback } from 'react';
import { WS_CONFIG } from '../config';

let socketInstance = null;

export const useWebSocket = (token, options = {}) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const [error, setError] = useState(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const listenersRef = useRef({});
  const reconnectTimeoutRef = useRef(null);

  const emit = useCallback((event, data) => {
    if (socketInstance && isConnected) {
      socketInstance.emit(event, { ...data, timestamp: new Date().toISOString() });
    }
  }, [isConnected]);

  const on = useCallback((event, callback) => {
    if (!listenersRef.current[event]) {
      listenersRef.current[event] = [];
    }
    listenersRef.current[event].push(callback);

    // S'enregistrer auprès du socket si déjà connecté
    if (socketInstance) {
      socketInstance.on(event, callback);
    }

    return () => {
      listenersRef.current[event] = listenersRef.current[event].filter(cb => cb !== callback);
    };
  }, []);

  const off = useCallback((event, callback) => {
    if (socketInstance) {
      socketInstance.off(event, callback);
    }
  }, []);

  useEffect(() => {
    if (!token || !WS_CONFIG.url) {
      return;
    }

    const connect = () => {
      try {
        // Éviter les connexions multiples
        if (socketInstance && socketInstance.connected) {
          setIsConnected(true);
          return;
        }

        // Import dynamique de Socket.IO côté client
        const ioScript = document.createElement('script');
        ioScript.src = 'https://cdn.socket.io/4.5.4/socket.io.min.js';
        ioScript.onload = () => {
          const { io } = window;
          if (io) {
            socketInstance = io(WS_CONFIG.url, {
              auth: { token },
              reconnection: true,
              reconnectionDelay: WS_CONFIG.reconnectInterval,
              reconnectionAttempts: WS_CONFIG.maxReconnectAttempts,
              ...options
            });

            // Event listeners
            socketInstance.on('connect', () => {
              setIsConnected(true);
              setReconnectAttempts(0);
              setError(null);
              console.log('[WebSocket] Connecté');
            });

            socketInstance.on('disconnect', () => {
              setIsConnected(false);
              console.log('[WebSocket] Déconnecté');
            });

            socketInstance.on('error', (err) => {
              setError(err);
              console.error('[WebSocket] Erreur:', err);
            });

            socketInstance.on('reconnect_attempt', () => {
              setReconnectAttempts(prev => prev + 1);
            });

            // Appliquer les listeners enregistrés
            Object.entries(listenersRef.current).forEach(([event, callbacks]) => {
              callbacks.forEach(callback => {
                socketInstance.on(event, callback);
              });
            });
          }
        };
        document.head.appendChild(ioScript);
      } catch (err) {
        setError(err);
        console.error('[WebSocket] Erreur de connexion:', err);
      }
    };

    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      // Ne pas déconnecter le socket global pour permettre la persistance
    };
  }, [token]);

  return {
    isConnected,
    lastMessage,
    error,
    reconnectAttempts,
    emit,
    on,
    off,
    socket: socketInstance
  };
};

// Hook pour écouter un événement spécifique
export const useWebSocketEvent = (event, callback, dependencies = []) => {
  useEffect(() => {
    if (socketInstance && socketInstance.connected) {
      socketInstance.on(event, callback);
      return () => socketInstance.off(event, callback);
    }
  }, [event, callback, ...dependencies]);
};

// Hook pour envoyer un message avec réponse
export const useWebSocketRPC = (token) => {
  const { emit } = useWebSocket(token);
  const [responses, setResponses] = useState({});

  const call = useCallback(async (event, data, timeout = 5000) => {
    return new Promise((resolve, reject) => {
      const id = Math.random().toString(36).substr(2, 9);
      const timer = setTimeout(() => {
        delete responses[id];
        reject(new Error('RPC timeout'));
      }, timeout);

      socketInstance.once(`${event}:response:${id}`, (response) => {
        clearTimeout(timer);
        delete responses[id];
        if (response.error) {
          reject(new Error(response.error));
        } else {
          resolve(response.data);
        }
      });

      emit(event, { ...data, _rpcId: id });
      setResponses(prev => ({ ...prev, [id]: true }));
    });
  }, [emit, responses]);

  return { call };
};
