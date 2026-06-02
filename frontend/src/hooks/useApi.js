import { useState, useCallback, useRef, useEffect } from 'react';
import { API_CONFIG } from '../config';

export const useApi = (token) => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const apiFetch = useCallback(async (endpoint, options = {}) => {
    setIsLoading(true);
    setError(null);

    const controller = new AbortController();
    timeoutRef.current = setTimeout(() => controller.abort(), API_CONFIG.timeout);

    try {
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const url = endpoint.startsWith('http')
        ? endpoint
        : `${API_CONFIG.baseUrl}${endpoint}`;

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError('Authentification requise');
          throw new Error('Unauthorized');
        }
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      setError(null);
      return data;
    } catch (err) {
      if (err.name === 'AbortError') {
        setError('Délai d\'attente dépassé');
      } else {
        setError(err.message || 'Une erreur est survenue');
      }
      throw err;
    } finally {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsLoading(false);
    }
  }, [token]);

  return {
    apiFetch,
    error,
    isLoading,
    setError,
    setIsLoading
  };
};
