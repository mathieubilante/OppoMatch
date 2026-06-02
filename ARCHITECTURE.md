# 🏗️ Architecture Refactorisée - OppoMatch

## Diagramme d'Architecture Global

```
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION OPPO-MATCH                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              REACT APP (main.jsx)                       │   │
│  │                                                         │   │
│  │  ┌──────────────────────────────────────────────────┐  │   │
│  │  │   <AuthProvider>                                 │  │   │
│  │  │                                                  │  │   │
│  │  │   ┌──────────────────────────────────────────┐  │  │   │
│  │  │   │   <App />                                │  │  │   │
│  │  │   │                                          │  │  │   │
│  │  │   │   • Fetch token & user: useAuthContext  │  │  │   │
│  │  │   │   • API calls: useApi(token)            │  │  │   │
│  │  │   │   • Form state: useFormReducer          │  │  │   │
│  │  │   │   • WebSocket: useWebSocket(token)      │  │  │   │
│  │  │   │                                          │  │  │   │
│  │  │   └──────────────────────────────────────────┘  │  │   │
│  │  │                                                  │  │   │
│  │  └──────────────────────────────────────────────────┘  │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                           │
                           │ (HTTP + WebSocket)
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Flask + Socket.IO)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                REST Endpoints                            │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │ POST /api/auth/register      - Inscription              │   │
│  │ POST /api/auth/login         - Connexion                │   │
│  │ POST /api/auth/verify        - Vérifier token           │   │
│  │ POST /api/auth/refresh       - Rafraîchir token         │   │
│  │ GET  /api/jobs               - Lister les offres        │   │
│  │ POST /api/matches            - Enregistrer like/pass    │   │
│  │ PUT  /api/users/{me}/profile - Mettre à jour profil    │   │
│  │ PUT  /api/users/{me}/prefs   - Mettre à jour prefs     │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              WebSocket Events (Socket.IO)               │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │ message:send        - Envoyer un message                │   │
│  │ message:new         - Recevoir un message               │   │
│  │ message:history     - Récupérer l'historique            │   │
│  │ notification:new    - Notifications temps réel          │   │
│  │ status:online       - Statut utilisateur                │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Configuration & Database                    │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │ • config.py        - Configuration par environnement     │   │
│  │ • .env             - Variables d'environnement          │   │
│  │ • SQLite/JSON      - Persistance données                │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Frontend - Arborescence des Fichiers

```
frontend/
├── src/
│   ├── config/
│   │   ├── index.js              # API_CONFIG, WS_CONFIG, FEATURE_FLAGS
│   │   └── styles.js             # THEME, COMMON_STYLES
│   │
│   ├── constants/
│   │   └── formData.js           # Données statiques (DOMAINS, JOBS, etc.)
│   │
│   ├── hooks/
│   │   ├── useAuth.js            # Authentification avec persistance
│   │   ├── useApi.js             # Requêtes HTTP avec token auto
│   │   ├── useFormReducer.js     # Gestion état formulaire
│   │   └── useWebSocket.js       # WebSocket/Socket.IO
│   │
│   ├── context/
│   │   └── AuthContext.jsx       # Provider + AuthGuard
│   │
│   ├── components/
│   │   ├── common/
│   │   │   └── FormComponents.jsx # InputField, Button, Card, Badge, etc.
│   │   │
│   │   ├── auth/
│   │   │   └── OptimizedSignupFlow.jsx  # Formulaire avec useFormReducer
│   │   │
│   │   ├── swipe/
│   │   │   └── SwipeableCard.jsx # Drag-drop Tinder-like
│   │   │
│   │   └── messenger/
│   │       └── RecruitersMessenger.jsx   # Chat WebSocket temps réel
│   │
│   ├── App.jsx                  # Logique principale
│   ├── main.jsx                 # Entry point + AuthProvider
│   └── index.css                # Styles globaux
│
├── public/
│
├── .env.example                 # Template variables Vite
├── .env.local                   # À créer (variables réelles)
├── vite.config.js              # Aliases + proxy API
├── package.json                # (updated avec framer-motion & socket.io-client)
└── ...
```

---

## Backend - Arborescence des Fichiers

```
backend/
├── app.py                       # Application Flask principale
├── config.py                    # Gestion configuration (dev/prod/test)
├── .env.example                 # Template variables
├── .env                         # À créer (variables réelles)
│
├── uploads/                     # Fichiers uploadés (CV, photos)
├── chat_history.json            # Messages persistés (si JSON mode)
├── chat_history.db              # Messages persistés (si SQLite mode)
├── requirements.txt             # Dépendances Python
└── ...
```

---

## Flux de Données - Authentification

```
┌─────────────────────────────────────────────────────────────────┐
│                   FLUX D'AUTHENTIFICATION                        │
└─────────────────────────────────────────────────────────────────┘

1. PREMIÈRE VISITE (app chargée)
   ┌──────────────────────────────────────────────────────────┐
   │ Browser                                  Backend          │
   │                                                           │
   │ localStorage.getItem('token')                           │
   │    └─→ NOT FOUND                                        │
   │                                                           │
   │ → Afficher formulaire SignUp                            │
   └──────────────────────────────────────────────────────────┘

2. APRÈS INSCRIPTION (SignUp)
   ┌──────────────────────────────────────────────────────────┐
   │ Browser                         Backend                  │
   │                                                           │
   │ POST /api/auth/register     ──→                          │
   │ (email, password, name)         │ Créer user             │
   │                                 │ Générer token JWT       │
   │                         ←── {token, user}                │
   │                                                           │
   │ localStorage.setItem(token)                             │
   │ → App rendu avec AuthContext                            │
   └──────────────────────────────────────────────────────────┘

3. RECHARGEMENT DE PAGE (next visit)
   ┌──────────────────────────────────────────────────────────┐
   │ Browser                         Backend                  │
   │                                                           │
   │ localStorage.getItem('token')                           │
   │    └─→ Token trouvé                                     │
   │                                                           │
   │ GET /api/auth/verify        ──→                          │
   │ (token)                         │ Vérifier signature       │
   │                         ←── {user, valid: true}         │
   │                                                           │
   │ → Session restaurée                                     │
   │ → UserContext update                                    │
   │ → Accès au dashboard                                    │
   └──────────────────────────────────────────────────────────┘

4. TOKEN EXPIRÉ (refresh)
   ┌──────────────────────────────────────────────────────────┐
   │ Browser                         Backend                  │
   │                                                           │
   │ GET /api/auth/verify        ──→                          │
   │                                 │ Token invalide          │
   │                         ←── {valid: false}              │
   │                                                           │
   │ POST /api/auth/refresh      ──→                          │
   │ (old_token)                     │ Valider + generer new  │
   │                         ←── {token: new_token}          │
   │                                                           │
   │ localStorage.setItem(new_token)                         │
   │ → Session restaurée avec nouveau token                  │
   └──────────────────────────────────────────────────────────┘
```

---

## Flux de Données - WebSocket Messages

```
┌─────────────────────────────────────────────────────────────────┐
│              FLUX DE MESSAGES EN TEMPS RÉEL                     │
└─────────────────────────────────────────────────────────────────┘

INITIAL SETUP
   ┌──────────────────────────────────────────────────────────┐
   │ Browser                         Backend                  │
   │                                                           │
   │ io.connect(url, {              │ Écouter connexion       │
   │   auth: { token }              │ Vérifier token          │
   │ })                             │ Associer user_id        │
   │                         ←── connect                     │
   │                                                           │
   │ emit('message:get_history') ──→                          │
   │                                 │ Charger messages       │
   │                         ←── on('message:history', [...])│
   │                                                           │
   │ // Prêt à envoyer/recevoir                              │
   └──────────────────────────────────────────────────────────┘

ENVOYER UN MESSAGE
   ┌──────────────────────────────────────────────────────────┐
   │ Browser                         Backend                  │
   │                                                           │
   │ emit('message:send', {          │ Valider message        │
   │   text: "...",                  │ Sauvegarder DB         │
   │   timestamp: now()              │ Notifier recruteur     │
   │ })                              │ Émettre à tous         │
   │                         ←── on('message:new', {msg})    │
   │                                                           │
   │ messages.push(msg)                                      │
   │ UI mise à jour                                          │
   └──────────────────────────────────────────────────────────┘

RECONNEXION AUTO
   ┌──────────────────────────────────────────────────────────┐
   │ Browser                         Backend                  │
   │                                                           │
   │ // Perte connexion (offline)                            │
   │ // Socket.IO détecte...                                 │
   │                                                           │
   │ // Tentative reconnexion auto                           │
   │ io.connect() ──→ [RETRY_1]                              │
   │               ──→ [RETRY_2]                             │
   │               ──→ [RETRY_3]                             │
   │                                                           │
   │ // Après max attempts                                   │
   │ isConnected = false                                    │
   │ UI affiche "Connecté" = false                           │
   └──────────────────────────────────────────────────────────┘
```

---

## Flux de Données - Swipe Matches

```
┌─────────────────────────────────────────────────────────────────┐
│                   FLUX DE SWIPE (MATCHING)                      │
└─────────────────────────────────────────────────────────────────┘

AFFICHAGE CARD
   ┌─────────────────────────────────────┐
   │ ┌─────────────────────────────────┐ │
   │ │  TITLE                          │ │
   │ │  Company | Location             │ │
   │ │                                 │ │
   │ │  Description ...                │ │
   │ │                                 │ │
   │ │  Type | Salary | Match%         │ │
   │ │  [tag1] [tag2] [tag3]           │ │
   │ │                                 │ │
   │ │  ← Drag to swipe →              │ │
   │ └─────────────────────────────────┘ │
   │  ✗  [Neutral zone]  ✓              │
   └─────────────────────────────────────┘

SWIPE LOGIC
   ┌──────────────────────────────────────────────────────────┐
   │ User Action                     Backend                  │
   │                                                           │
   │ Drag left (< -100px)    ──→                              │
   │ onPass(job)                     │ POST /api/matches      │
   │                                 │ { jobId, action: pass} │
   │                         ←── ok                           │
   │                                                           │
   │ currentIndex++                                          │
   │ Afficher prochaine card                                 │
   │                                                           │
   │ ────────────────────────────────────────────────────────│
   │                                                           │
   │ Drag right (> +100px)   ──→                              │
   │ onSwipe(job)                    │ POST /api/matches      │
   │                                 │ { jobId, action: like }│
   │                         ←── ok                           │
   │                                                           │
   │ currentIndex++                                          │
   │ likedJobs.push(jobId)                                   │
   │ Afficher prochaine card                                 │
   │                                                           │
   │ ────────────────────────────────────────────────────────│
   │                                                           │
   │ Si currentIndex === jobs.length                         │
   │   → Recharger jobs depuis API                           │
   │   → Réinitialiser currentIndex                          │
   └──────────────────────────────────────────────────────────┘
```

---

## État Global - useAuth Hook

```javascript
// État conservé dans Auth Hook
{
  token: string | null          // JWT token
  user: {                        // Données utilisateur
    id: string
    name: string
    email: string
    // ... autres champs
  }
  isAuthenticated: boolean       // Token valide ?
  isLoading: boolean            // Chargement en cours ?
  error: string | null          // Message d'erreur

  // Fonctions
  login(email, password)        // Connexion
  register(email, pwd, name)    // Inscription
  logout()                       // Déconnexion
  refreshToken(token)           // Rafraîchir token
}
```

---

## État Formulaire - useFormReducer Hook

```javascript
// État du formulaire
{
  data: {                        // Valeurs des champs
    name: '',
    email: '',
    password: '',
    // ... autres champs
  },
  errors: {                      // Messages d'erreur
    name: 'Required field',
    // ... autres erreurs
  },
  touched: {                     // Champs visités
    name: true,
    // ... autres champs
  },
  isLoading: boolean            // Soumission en cours ?

  // Fonctions
  setField(name, value)         // Modifier un champ
  setFields({...})              // Modifier plusieurs champs
  toggleArrayItem(name, item)   // Toggle item dans array
  setError(field, msg)          // Ajouter erreur
  clearError(field)             // Retirer erreur
  reset(data)                   // Réinitialiser
  setLoading(bool)              // Marquer loading
}
```

---

## Cycle de Vie - OptimizedSignupFlow

```
┌────────────────────────────────────────────────────────────────┐
│                    SIGNUP FLOW LIFECYCLE                       │
└────────────────────────────────────────────────────────────────┘

STEP: welcome
  ┌─────────────────────────────────────────┐
  │ Écran de bienvenue                      │
  │ Afficher logo + bouton "Créer compte"   │
  │ → Click → goto: account                 │
  └─────────────────────────────────────────┘
        ↓

STEP: account (25%)
  ┌─────────────────────────────────────────┐
  │ Form: [name] [email] [password]         │
  │ Validation: email format, pwd strength  │
  │ → Click register                        │
  │   ├─→ POST /api/auth/register           │
  │   ├─→ Reçu token + userId               │
  │   └─→ goto: identity                    │
  └─────────────────────────────────────────┘
        ↓

STEP: identity (50%)
  ┌─────────────────────────────────────────┐
  │ Form: [domain] [diploma] [country]      │
  │       [city] [phone]                    │
  │ → Click suivant                         │
  │   ├─→ PUT /api/users/{id}/profile       │
  │   ├─→ OK                                │
  │   └─→ goto: skills                      │
  └─────────────────────────────────────────┘
        ↓

STEP: skills (75%)
  ┌─────────────────────────────────────────┐
  │ Multi-select: [skill1] [skill2] ...     │
  │ Groupé par secteur                      │
  │ → Click suivant                         │
  │   └─→ goto: prefs                       │
  └─────────────────────────────────────────┘
        ↓

STEP: prefs (100%)
  ┌─────────────────────────────────────────┐
  │ Form: [jobTypes] [zones] [salary]       │
  │ → Click terminer                        │
  │   ├─→ PUT /api/users/{id}/preferences   │
  │   ├─→ OK                                │
  │   └─→ onDone({form, authData})          │
  │       → goto: dashboard                 │
  └─────────────────────────────────────────┘
```

---

## Intégration des Composants dans App.jsx

```
┌─────────────────────────────────────────────────────────────┐
│                  ARBORESCENCE DES COMPOSANTS                 │
└─────────────────────────────────────────────────────────────┘

<AuthProvider>
  │
  └─ <App />
     │
     ├─ Vérifier isAuthenticated
     │
     ├─ if (!isAuthenticated)
     │  └─ <SignupContainer>
     │     └─ <OptimizedSignupFlow />
     │        ├─ useFormReducer({...})
     │        └─ apiFetch('/api/auth/register')
     │
     └─ if (isAuthenticated)
        └─ <AuthGuard>
           └─ <DashboardContainer>
              │
              ├─ Header + Logout
              ├─ Tabs: [Match] [Messages] [Profile]
              │
              ├─ Tab: Match
              │  ├─ <SwipeableCard />
              │  │  └─ onSwipe/onPass → apiFetch
              │  └─ <SwipeControls />
              │
              ├─ Tab: Messages
              │  └─ <RecruitersMessenger />
              │     ├─ useWebSocket(token)
              │     └─ Socket.IO emit/on
              │
              └─ Tab: Profile
                 └─ Display user + cvScore
```

---

**Architecture v1.0 - Prête pour production** ✅
