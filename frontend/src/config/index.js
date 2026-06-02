// Configuration centralisée de l'application
export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE || 'http://localhost:5000',
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '30000'),
  endpoints: {
    auth: {
      register: '/api/auth/register',
      login: '/api/auth/login',
      verify: '/api/auth/verify',
      logout: '/api/auth/logout',
      refresh: '/api/auth/refresh',
      social: '/api/auth/social'
    },
    users: {
      profile: (userId) => `/api/users/${userId}/profile`,
      preferences: (userId) => `/api/users/${userId}/preferences`,
      progress: (userId) => `/api/users/${userId}/progress`
    },
    jobs: '/api/jobs',
    matches: '/api/matches',
    messages: '/api/messages',
    cv: '/api/cv/upload',
    salary: '/api/salary/recommendation'
  }
};

export const WS_CONFIG = {
  url: import.meta.env.VITE_WS_BASE || 'ws://localhost:5000',
  reconnectInterval: parseInt(import.meta.env.VITE_WS_RECONNECT_INTERVAL || '3000'),
  maxReconnectAttempts: 5
};

export const FEATURE_FLAGS = {
  enableAnimations: import.meta.env.VITE_ENABLE_ANIMATIONS === 'true',
  enableSocketIO: import.meta.env.VITE_ENABLE_SOCKET_IO === 'true'
};
