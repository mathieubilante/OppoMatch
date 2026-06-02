# OppoMatch - Guide de Refactorisation

## 📋 Sommaire des Améliorations Implémentées

Ce guide documente toutes les améliorations apportées à l'application OppoMatch suivant vos demandes.

---

## 1. **Extraction des Styles et Configuration Centralisée**

### Fichiers créés:
- `src/config/index.js` - Configuration API centralisée
- `src/config/styles.js` - Thème et styles réutilisables
- `.env.example` - Variables d'environnement Vite

### Utilisation:

```javascript
import { API_CONFIG, WS_CONFIG, FEATURE_FLAGS } from '@/config';
import { THEME, COMMON_STYLES } from '@/config/styles';

// Accès aux URLs d'API
const userProfile = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.users.profile(userId)}`);

// Utilisation du thème
const buttonStyle = {
  ...COMMON_STYLES.button.primary,
  color: THEME.colors.primary
};
```

### Variables d'environnement:

```env
# .env (à créer localement)
VITE_API_BASE=http://localhost:5000
VITE_WS_BASE=ws://localhost:5000
VITE_ENABLE_ANIMATIONS=true
VITE_ENABLE_SOCKET_IO=true
```

---

## 2. **useReducer pour Gestion d'État Complexe**

### Fichiers créés:
- `src/hooks/useFormReducer.js` - Hook réutilisable pour formulaires
- `src/components/auth/OptimizedSignupFlow.jsx` - Nouvelle version avec useReducer

### Avant (useState multiples):
```javascript
const [form, setForm] = useState({ name: "", email: "", password: "", ... });
const [errors, setErrors] = useState({});
const [touched, setTouched] = useState({});
```

### Après (useReducer centralisé):
```javascript
const form = useFormReducer({
  name: '', email: '', password: '', ...
});

// Simple API:
form.setField('email', 'user@example.com');
form.setError('email', 'Email invalide');
form.toggleArrayItem('skills', 'React');
```

### Bénéfices:
✅ Séparation logique/affichage  
✅ Traçabilité des mutations  
✅ Réducteur testable et prédictible  

---

## 3. **Persistance d'Authentification (JWT)**

### Fichiers créés:
- `src/hooks/useAuth.js` - Hook d'authentification avec persistance
- `src/context/AuthContext.jsx` - Provider global d'authentification
- `src/hooks/useApi.js` - Hook API avec token automatique

### Installation et utilisation:

**1. Envelopper l'app avec AuthProvider:**

```javascript
import { AuthProvider } from '@/context/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <YourApp />
    </AuthProvider>
  );
}
```

**2. Utiliser le hook d'authentification:**

```javascript
import { useAuthContext, AuthGuard } from '@/context/AuthContext';

function MyComponent() {
  const { token, user, isAuthenticated, logout } = useAuthContext();
  
  // Protéger les routes
  return (
    <AuthGuard>
      <ProtectedContent />
    </AuthGuard>
  );
}
```

**3. Automatisation du token dans les requêtes:**

```javascript
const { apiFetch } = useApi(token);

// Le token est envoyé automatiquement en Authorization header
const profile = await apiFetch('/api/users/profile');
```

### Comportement:
- ✅ Token stocké en localStorage (clé: `oppomatch_token`)
- ✅ Token restauré au rechargement de page
- ✅ Vérification de validité du token au démarrage
- ✅ Rafraîchissement automatique si expiré
- ✅ Gestion de la déconnexion sécurisée

---

## 4. **Animations Swipe Tinder-like**

### Fichiers créés:
- `src/components/swipe/SwipeableCard.jsx` - Composants de carte avec gestes

### Utilisation:

```javascript
import { SwipeableCard, SwipeControls } from '@/components/swipe/SwipeableCard';

function MatchTab() {
  const [currentJob, setCurrentJob] = useState(jobs[0]);
  
  return (
    <>
      <SwipeableCard
        card={currentJob}
        animations={true}
        onSwipe={(job) => {
          // Utilisateur a swipé à droite (like)
          likeJob(job);
          moveToNext();
        }}
        onPass={(job) => {
          // Utilisateur a swipé à gauche (pass)
          passJob(job);
          moveToNext();
        }}
      />
      
      <SwipeControls
        onLike={() => likeJob(currentJob)}
        onPass={() => passJob(currentJob)}
        loading={false}
      />
    </>
  );
}
```

### Fonctionnalités:
- 🖱️ Drag & drop sur desktop
- 📱 Touch support sur mobile
- ✨ Indicateurs visuels (✓/✗)
- 🎯 Thresholds de détection (100px)
- 🔧 Flag `animations` pour désactiver si besoin

---

## 5. **WebSockets en Temps Réel (Messages Recruteur)**

### Fichiers créés:
- `src/hooks/useWebSocket.js` - Hook WebSocket avec Socket.IO
- `src/components/messenger/RecruitersMessenger.jsx` - Composant chat en temps réel

### Installation du package:

```bash
npm install socket.io-client
```

### Utilisation:

```javascript
import { RecruitersMessenger } from '@/components/messenger/RecruitersMessenger';

function App() {
  const { token } = useAuthContext();
  
  return (
    <RecruitersMessenger userToken={token} />
  );
}
```

### Hook WebSocket avancé:

```javascript
import { useWebSocket, useWebSocketEvent, useWebSocketRPC } from '@/hooks/useWebSocket';

function MyComponent() {
  const { token } = useAuthContext();
  const { emit, on, isConnected } = useWebSocket(token);
  
  // Écouter un événement
  useWebSocketEvent('message:new', (message) => {
    console.log('Nouveau message:', message);
  });
  
  // Envoyer un message
  const sendMessage = () => {
    emit('message:send', { text: 'Hello!' });
  };
  
  // RPC (demande-réponse)
  const { call } = useWebSocketRPC(token);
  const response = await call('get_user_data', { userId: 123 });
}
```

### Comportement:
- ✅ Connexion automatique avec authentification
- ✅ Reconnexion automatique en cas de déconnexion
- ✅ Histoire des messages persistante
- ✅ Indicateur de connexion en temps réel
- ✅ Gestion de la déconnexion propre

---

## 6. **Dépendances Ajoutées**

```bash
npm install framer-motion socket.io-client
```

### Versions:
```json
{
  "framer-motion": "^11.0.0",
  "socket.io-client": "^4.5.4"
}
```

---

## 7. **Composants Réutilisables**

### Fichier: `src/components/common/FormComponents.jsx`

Tous les composants utilisent le thème centralisé:

```javascript
import { InputField, SelectField, Button, Card, Badge, LoadingSpinner } from '@/components/common/FormComponents';

// Exemple complet
<Card>
  <InputField
    label="Email"
    type="email"
    placeholder="user@example.com"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    error={errors.email}
    touched={touched.email}
  />
  
  <SelectField
    label="Pays"
    options={countries}
    value={country}
    onChange={(e) => setCountry(e.target.value)}
  />
  
  <Button variant="primary" loading={isLoading}>
    Envoyer
  </Button>
</Card>
```

---

## 8. **Configuration Backend avec Variables d'Environnement**

### Fichiers créés:
- `backend/config.py` - Gestion centralisée de la configuration
- `backend/.env.example` - Template de variables

### Utilisation dans Flask:

```python
from config import active_config

app = Flask(__name__)
app.config.from_object(active_config)

# Accès aux variables
api_base = active_config.CORS_ORIGINS
db_url = active_config.DATABASE_URL
```

### Variables Backend:
```env
FLASK_ENV=development
DEBUG=True
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
ANTHROPIC_API_KEY=your_key
JWT_SECRET_KEY=your_secret
CHAT_PERSISTENCE=json
```

---

## 📱 **Migration pas à pas**

### Phase 1: Configuration (DÉJÀ FAITE)
- ✅ Variables d'environnement
- ✅ Styles centralisés
- ✅ Constantes partagées

### Phase 2: Hooks et Contextes (DÉJÀ FAIT)
- ✅ useFormReducer
- ✅ useAuth avec persistance
- ✅ useApi avec token automatique
- ✅ useWebSocket

### Phase 3: Composants (DÉJÀ FAIT)
- ✅ FormComponents réutilisables
- ✅ SwipeableCard
- ✅ RecruitersMessenger
- ✅ OptimizedSignupFlow

### Phase 4: Intégration dans App.jsx (À FAIRE)

1. **Envelopper avec AuthProvider:**
```javascript
import { AuthProvider } from '@/context/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
```

2. **Remplacer SignupFlow par OptimizedSignupFlow:**
```javascript
import { OptimizedSignupFlow } from '@/components/auth/OptimizedSignupFlow';
// Remplacer: <SignupFlow /> par <OptimizedSignupFlow />
```

3. **Utiliser les nouveaux composants:**
```javascript
import { RecruitersMessenger } from '@/components/messenger/RecruitersMessenger';
import { SwipeableCard, SwipeControls } from '@/components/swipe/SwipeableCard';

// Dans l'onglet match
<SwipeableCard card={currentJob} onSwipe={handleSwipe} onPass={handlePass} />

// Dans l'onglet messages
<RecruitersMessenger userToken={token} />
```

4. **Mettre à jour l'apiFetch:**
```javascript
import { useApi } from '@/hooks/useApi';
import { useAuthContext } from '@/context/AuthContext';

function MainApp() {
  const { token } = useAuthContext();
  const { apiFetch, error } = useApi(token);
  
  // Utiliser apiFetch directement - token automatique
  const loadJobs = async () => {
    const jobs = await apiFetch('/api/jobs');
  };
}
```

---

## 🔐 **Checklist de Sécurité**

- [ ] JWT_SECRET_KEY configuré en production
- [ ] CORS_ORIGINS restreint aux domaines légitimes
- [ ] Validations côté client ET serveur
- [ ] Token JWT avec expiration
- [ ] HTTPS obligatoire en production
- [ ] Gestion des erreurs sans révéler d'infos sensibles
- [ ] Rate limiting sur les endpoints critiques

---

## 🐛 **Troubleshooting**

### Token non persisté
→ Vérifier que localStorage n'est pas désactivé  
→ Vérifier les cookies dans les DevTools

### Messages WebSocket pas reçus
→ Vérifier que Socket.IO est chargé (devtools réseau)  
→ Vérifier les logs du serveur Flask  
→ Vérifier l'authentification du WebSocket

### Styles non appliqués
→ Vérifier que `THEME` est importé correctement  
→ Vérifier les noms de couleurs (ex: `THEME.colors.primary`)

---

## 📚 **Ressources**

- [Documentation Vite Variables d'Environnement](https://vitejs.dev/guide/env-and-modes.html)
- [Socket.IO Client](https://socket.io/docs/v4/client-api/)
- [React Hooks Patterns](https://react.dev/reference/react)
- [JWT Authentication](https://jwt.io/)

---

**Dernière mise à jour:** Juin 2026  
**Version:** 1.0 Optimisée
