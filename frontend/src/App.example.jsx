/**
 * GUIDE D'INTÉGRATION DES AMÉLIORATIONS DANS App.jsx
 * 
 * Ce fichier montre comment intégrer tous les nouveaux hooks et contextes
 * dans votre App.jsx existant.
 */

import { useState, useRef, useEffect, useCallback } from "react";
import { useAuthContext, AuthGuard } from "./context/AuthContext";
import { useApi } from "./hooks/useApi";
import { OptimizedSignupFlow } from "./components/auth/OptimizedSignupFlow";
import { RecruitersMessenger } from "./components/messenger/RecruitersMessenger";
import { SwipeableCard, SwipeControls } from "./components/swipe/SwipeableCard";
import { FEATURE_FLAGS } from "./config";

// ============================================
// 1. UTILISER LE CONTEXTE D'AUTHENTIFICATION
// ============================================
function App() {
  const { 
    token, 
    user, 
    isAuthenticated, 
    isLoading: authLoading, 
    logout 
  } = useAuthContext();
  
  // 2. INITIALISER L'API AVEC LE TOKEN
  const { apiFetch, error: apiError, isLoading: apiLoading } = useApi(token);

  const [currentView, setCurrentView] = useState("auth"); // "auth" ou "dashboard"
  const [cvScore, setCvScore] = useState(0);

  // ============================================
  // 3. STRUCTURE DU COMPOSANT
  // ============================================
  
  if (authLoading) {
    return <LoadingScreen />;
  }

  // Afficher le formulaire d'inscription si pas authentifié
  if (!isAuthenticated) {
    return (
      <SignupContainer>
        <OptimizedSignupFlow 
          onDone={(data) => {
            setCvScore(80); // Score par défaut
            setCurrentView("dashboard");
          }}
          apiFetch={apiFetch}
        />
      </SignupContainer>
    );
  }

  // Afficher le dashboard si authentifié
  return (
    <AuthGuard>
      <DashboardContainer
        user={user}
        token={token}
        apiFetch={apiFetch}
        onLogout={logout}
        cvScore={cvScore}
      />
    </AuthGuard>
  );
}

// ============================================
// 4. COMPOSANT DASHBOARD OPTIMISÉ
// ============================================
function DashboardContainer({ user, token, apiFetch, onLogout, cvScore }) {
  const [tab, setTab] = useState("match");
  const [jobs, setJobs] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedJobs, setLikedJobs] = useState([]);

  // Charger les offres au montage
  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = useCallback(async () => {
    try {
      // apiFetch gère automatiquement le token et les headers
      const response = await apiFetch('/api/jobs');
      setJobs(Array.isArray(response) ? response : response.jobs || []);
      setCurrentIndex(0);
    } catch (err) {
      console.error('Erreur chargement offres:', err);
    }
  }, [apiFetch]);

  const handleSwipe = useCallback(async (job) => {
    try {
      await apiFetch(`/api/matches`, {
        method: 'POST',
        body: JSON.stringify({
          jobId: job.id,
          action: 'like'
        })
      });
      setLikedJobs(prev => [...prev, job.id]);
      moveNext();
    } catch (err) {
      console.error('Erreur lors du swipe:', err);
    }
  }, [apiFetch]);

  const handlePass = useCallback(async (job) => {
    try {
      await apiFetch(`/api/matches`, {
        method: 'POST',
        body: JSON.stringify({
          jobId: job.id,
          action: 'pass'
        })
      });
      moveNext();
    } catch (err) {
      console.error('Erreur lors du pass:', err);
    }
  }, [apiFetch]);

  const moveNext = () => {
    if (currentIndex < jobs.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      loadJobs(); // Recharger les offres
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottom: '1px solid #334155',
        background: '#0F172A'
      }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>
          OppoMatch
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 14, color: '#94A3B8' }}>
            {user?.name}
          </span>
          <button
            onClick={onLogout}
            style={{
              padding: '8px 16px',
              background: '#FF6B6B',
              color: '#FFF',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 600
            }}
          >
            Déconnexion
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: 16,
        padding: 16,
        borderBottom: '1px solid #334155',
        background: '#0F172A'
      }}>
        {['match', 'messages', 'profile'].map(tabName => (
          <button
            key={tabName}
            onClick={() => setTab(tabName)}
            style={{
              padding: '8px 16px',
              background: tab === tabName ? '#6C63FF' : 'transparent',
              color: '#FFF',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 600,
              transition: 'all 0.2s'
            }}
          >
            {tabName === 'match' ? '💼 Matches' : tabName === 'messages' ? '💬 Messages' : '👤 Profil'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        {tab === 'match' && jobs.length > 0 && FEATURE_FLAGS.enableAnimations && (
          <MatchTab 
            currentJob={jobs[currentIndex]}
            onSwipe={handleSwipe}
            onPass={handlePass}
            total={jobs.length}
            index={currentIndex}
          />
        )}

        {tab === 'messages' && (
          <MessagesTab token={token} />
        )}

        {tab === 'profile' && (
          <ProfileTab user={user} cvScore={cvScore} />
        )}
      </div>
    </div>
  );
}

// ============================================
// 5. ONGLET MATCH AVEC SWIPE ANIMATIONS
// ============================================
function MatchTab({ currentJob, onSwipe, onPass, total, index }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 24,
      padding: 24
    }}>
      <div style={{ fontSize: 14, color: '#94A3B8' }}>
        {index + 1} / {total}
      </div>

      <SwipeableCard
        card={currentJob}
        animations={true}
        onSwipe={onSwipe}
        onPass={onPass}
      />

      <SwipeControls
        onLike={() => onSwipe(currentJob)}
        onPass={() => onPass(currentJob)}
        loading={false}
      />
    </div>
  );
}

// ============================================
// 6. ONGLET MESSAGES AVEC WEBSOCKETS
// ============================================
function MessagesTab({ token }) {
  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <RecruitersMessenger userToken={token} />
    </div>
  );
}

// ============================================
// 7. ONGLET PROFIL
// ============================================
function ProfileTab({ user, cvScore }) {
  return (
    <div style={{
      maxWidth: 600,
      margin: '0 auto',
      background: '#1E293B',
      padding: 24,
      borderRadius: 12,
      color: '#FFF'
    }}>
      <h2 style={{ margin: '0 0 16px' }}>Mon Profil</h2>
      <div style={{ fontSize: 14, lineHeight: 2 }}>
        <div><strong>Nom:</strong> {user?.name}</div>
        <div><strong>Email:</strong> {user?.email}</div>
        <div><strong>Score CV:</strong> {cvScore}%</div>
      </div>
    </div>
  );
}

// ============================================
// 8. COMPOSANTS UTILITAIRES
// ============================================
function LoadingScreen() {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      background: '#0F172A',
      color: '#94A3B8'
    }}>
      <div>Chargement...</div>
    </div>
  );
}

function SignupContainer({ children }) {
  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      background: '#0F172A',
      color: '#FFF'
    }}>
      {children}
    </div>
  );
}

export default App;
