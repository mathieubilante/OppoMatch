import React, { createContext, useContext } from 'react';
import { useAuth } from '../hooks/useAuth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const auth = useAuth();

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return context;
};

// Guard component pour protéger les routes
export const AuthGuard = ({ children, fallback = null }) => {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return fallback || (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ fontSize: 14, color: '#94A3B8' }}>Chargement...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return fallback || null;
  }

  return children;
};
