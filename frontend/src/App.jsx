import { useState, useRef, useEffect, useCallback } from "react";

const JOBS = [
  { id: 1, title: "Développeur Full Stack", company: "TechNova", location: "Paris, France 🇫🇷", type: "CDI", salary: "45 000 – 60 000 €/an", match: 94, tags: ["React", "Node.js", "MongoDB"], logo: "TN", color: "#6C63FF", desc: "Rejoins une startup en pleine croissance et travaille sur des solutions web transversales." },
  { id: 2, title: "UX/UI Designer", company: "DesignHub", location: "Remote 🌍", type: "Freelance", salary: "400 – 600 €/jour", match: 87, tags: ["Figma", "Prototyping", "Motion"], logo: "DH", color: "#FF6B6B", desc: "Crée des expériences digitales impactantes pour des clients internationaux." },
  { id: 3, title: "Data Analyst", company: "FinSmart", location: "Dubaï, EAU 🇦🇪", type: "Stage", salary: "2 500 $/mois", match: 81, tags: ["Python", "SQL", "PowerBI"], logo: "FS", color: "#00C9A7", desc: "Participe à l'analyse de données financières stratégiques dans la fintech." },
  { id: 4, title: "Chef de Projet IT", company: "GlobalSys", location: "Lomé, Togo 🇹🇬", type: "CDI", salary: "A débattre", match: 78, tags: ["Agile", "Scrum", "Jira"], logo: "GS", color: "#FFBE9F", desc: "Pilote des projets internationaux dans le secteur bancaire." }
];

// Domaines et diplômes
const DOMAINS = ["Informatique", "Génie", "Commerce", "Marketing", "Santé", "Finance", "Design", "RH", "Logistique", "Agriculture"];
const DIPLOMAS = ["Bac", "Licence", "Master 1", "Master 2", "Doctorat", "Diplôme professionnel", "BTS", "DUT"];

// Pays d'Afrique de l'Ouest avec codes téléphoniques et villes
const WEST_AFRICA_COUNTRIES = {
  "Bénin": { code: "+229", cities: ["Cotonou", "Porto-Novo", "Parakou", "Abomey"] },
  "Burkina Faso": { code: "+226", cities: ["Ouagadougou", "Bobo-Dioulasso", "Koudougou", "Ouahigouya"] },
  "Côte d'Ivoire": { code: "+225", cities: ["Abidjan", "Yamoussoukro", "Bouaké", "Daloa"] },
  "Gambie": { code: "+220", cities: ["Banjul", "Serekunda", "Brikama", "Lamin"] },
  "Ghana": { code: "+233", cities: ["Accra", "Kumasi", "Takoradi", "Tema"] },
  "Guinée": { code: "+224", cities: ["Conakry", "Kindia", "Mamou", "Labé"] },
  "Guinée-Bissau": { code: "+245", cities: ["Bissau", "Bafatá", "Gabu", "Cacheu"] },
  "Liberia": { code: "+231", cities: ["Monrovia", "Gbarnga", "Kakata", "Greenville"] },
  "Mali": { code: "+223", cities: ["Bamako", "Gao", "Timbuktu", "Ségou"] },
  "Niger": { code: "+227", cities: ["Niamey", "Maradi", "Agadez", "Zinder"] },
  "Nigeria": { code: "+234", cities: ["Lagos", "Abuja", "Ibadan", "Kano"] },
  "Sénégal": { code: "+221", cities: ["Dakar", "Thiès", "Kaolack", "Saint-Louis"] },
  "Sierra Leone": { code: "+232", cities: ["Freetown", "Bo", "Kenema", "Koinadugu"] },
  "Togo": { code: "+228", cities: ["Lomé", "Sokodé", "Kara", "Kpalimé"] }
};

// Compétences organisées par secteur
const SKILLS_BY_SECTOR = {
  "Informatique": ["React", "Node.js", "Python", "Java", "SQL", "DevOps", "Cloud (AWS/GCP)", "Docker", "Git"],
  "Design": ["Figma", "Adobe XD", "UI/UX", "Prototypage", "Web Design", "Design graphique", "Motion Design"],
  "Marketing": ["Marketing Digital", "SEO", "Content Marketing", "Analytics", "Social Media", "Email Marketing", "Publicité"],
  "Finance": ["Excel", "Comptabilité", "Analyse financière", "Audit", "Budget", "Trésorerie", "Reporting"],
  "RH": ["Recrutement", "Paie", "SIRH", "Communication", "Formation", "Gestion talento", "Négociation"],
  "Vente": ["Prospection", "Négociation", "CRM", "B2B", "B2C", "Closing", "Customer Service"],
  "Gestion": ["Gestion de projet", "Agile/Scrum", "Leadership", "Planification", "Reporting", "Budgeting", "Analyse"]
};

const JOB_TYPES = ["CDI", "CDD", "Stage", "Freelance", "Alternance", "Contrat court terme", "Temps partiel"];
const ZONES = ["Locale", "National", "International", "Remote", "Hybride"];

const QUICK_ACTIONS = [
  { icon: "📄", label: "Améliore mon CV", prompt: "Analyse mon CV et donne-moi 5 conseils concrets pour l'améliorer et décrocher plus d'entretiens." },
  { icon: "🎤", label: "Prépare un entretien", prompt: "Prépare-moi pour un entretien d'embauche. Quelles sont les questions les plus fréquentes ?" },
  { icon: "✉️", label: "Lettre de motivation", prompt: "Aide-moi à rédiger une lettre de motivation percutante pour un poste informatique." },
  { icon: "🌍", label: "Travailler à l'étranger", prompt: "Je veux travailler à l'international. Quels pays offrent les meilleures opportunités ?" }
];

function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: 5, padding: "14px 18px", background: "#1E293B", borderRadius: "16px", alignSelf: "flex-start", alignItems: "center", width: "fit-content" }}>
      <div className="dot" style={{ width: 6, height: 6, background: "#94A3B8", borderRadius: "50%", animation: "bounce 1.4s infinite ease-in-out", animationDelay: "-0.32s" }} />
      <div className="dot" style={{ width: 6, height: 6, background: "#94A3B8", borderRadius: "50%", animation: "bounce 1.4s infinite ease-in-out", animationDelay: "-0.16s" }} />
      <div className="dot" style={{ width: 6, height: 6, background: "#94A3B8", borderRadius: "50%", animation: "bounce 1.4s infinite ease-in-out" }} />
    </div>
  );
}

function SignupFlow({ onDone, apiFetch }) {
  const [step, setStep] = useState("welcome");
  const [form, setForm] = useState({ name: "", email: "", password: "", domain: "Informatique", diploma: "Licence", country: "Togo", city: "", phone: "", profilePhoto: null, skills: [], jobTypes: [], zones: [], salary: "", isPremium: false });
  const [selectedSector, setSelectedSector] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [error, setError] = useState(null);
  const [authData, setAuthData] = useState(null);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePassword = (pwd) => {
    // Au moins 8 caractères, 1 majuscule, 1 chiffre, 1 caractère spécial
    const re = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return re.test(pwd);
  };

  const toggleSkill = (s) => setForm((f) => ({ ...f, skills: f.skills.includes(s) ? f.skills.filter((x) => x !== s) : [...f.skills, s] }));
  const toggleJobType = (t) => setForm((f) => ({ ...f, jobTypes: f.jobTypes.includes(t) ? f.jobTypes.filter((x) => x !== t) : [...f.jobTypes, t] }));
  const toggleZone = (z) => setForm((f) => ({ ...f, zones: f.zones.includes(z) ? f.zones.filter((x) => x !== z) : [...f.zones, z] }));

  const handleRegister = async () => {
    if (!validateEmail(form.email)) {
      setError("Email invalide (ex: user@example.com)");
      return;
    }
    if (!validatePassword(form.password)) {
      setError("Mot de passe: min 8 caractères, 1 majuscule, 1 chiffre, 1 caractère spécial (@$!%*?&)");
      return;
    }
    setLoadingAuth(true);
    setError(null);
    try {
      const response = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password, name: form.name })
      });
      setAuthData({ token: response.token, userId: response.userId });
      setForm((prev) => ({ ...prev, isPremium: false }));
      setStep("identity");
    } catch (err) {
      setError("Email déjà utilisé ou erreur. Réessaie.");
    } finally {
      setLoadingAuth(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    setLoadingAuth(true);
    setError(null);
    try {
      const data = await apiFetch('/api/auth/social', {
        method: 'POST',
        body: JSON.stringify({ provider })
      });
      if (data.success) {
        setAuthData({ token: data.token, userId: data.userId });
        setForm((prev) => ({
          ...prev,
          name: data.user.name || prev.name,
          email: data.user.email || prev.email,
          field: data.user.field || prev.field,
          level: data.user.level || prev.level,
          skills: data.user.skills || prev.skills,
          isPremium: true
        }));
        setStep("identity");
      }
    } catch (err) {
      setError("Erreur lors de la liaison avec le compte social.");
    } finally {
      setLoadingAuth(false);
    }
  };

  const handleSaveProfile = async () => {
    setError(null);
    try {
      if (authData?.userId) {
        await apiFetch(`/api/users/${authData.userId}/profile`, {
          method: 'PUT',
          body: JSON.stringify({ firstName: form.name.split(' ')[0] || form.name, lastName: form.name.split(' ').slice(1).join(' '), phone: form.phone, city: form.city, country: form.country, domain: form.domain, diploma: form.diploma })
        });
      }
    } catch (_) {
      // fallback silencieux
    }
  };
  // Fetch a salary suggestion from backend recommendation endpoint
  const fetchSalarySuggestion = async (country, scope) => {
    try {
      const params = new URLSearchParams();
      if (scope) {
        // map frontend French labels to backend scope keys
        const scopeMap = { Locale: 'local', National: 'national', International: 'international', Remote: 'remote', Hybride: 'hybride' };
        const mapped = scopeMap[scope] || scope.toLowerCase();
        params.set('scope', mapped);
      }
      if (country) params.set('country', country);
      const apiBase = window.location.origin.includes('localhost') ? 'http://127.0.0.1:5000' : window.location.origin;
      const res = await fetch(`${apiBase}/api/salary/recommendation?${params.toString()}`);
      if (!res.ok) return null;
      const data = await res.json();
      return data.recommended || null;
    } catch (err) {
      return null;
    }
  };

  const handleSavePreferences = async () => {
    setError(null);
    try {
      if (authData?.userId) {
        // if user didn't set salary, try to fetch suggestion
        let minSalary = form.salary;
        if (!minSalary) {
          minSalary = await fetchSalarySuggestion(form.country, form.zones?.[0]);
        }
        await apiFetch(`/api/users/${authData.userId}/preferences`, {
          method: 'PUT',
          body: JSON.stringify({
            jobTypes: form.jobTypes,
            zones: form.zones,
            minSalary: minSalary || 'À définir'
          })
        });
      }
    } catch (_) {
      // fallback silencieux
    }
  };

  // When user reaches preferences step, prefetch suggestion if salary empty
  useEffect(() => {
    let mounted = true;
    const prefill = async () => {
      if (step === 'prefs' && !form.salary) {
        const suggestion = await fetchSalarySuggestion(form.country, form.zones?.[0]);
        if (mounted && suggestion) setForm((f) => ({ ...f, salary: suggestion }));
      }
    };
    prefill();
    return () => { mounted = false; };
  }, [step]);

  if (step === "welcome") {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: 32, textAlign: "center" }}>
        <div style={{ width: 80, height: 80, borderRadius: 24, background: "linear-gradient(135deg, #6C63FF, #FF6B6B)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, marginBottom: 24, boxShadow: "0 12px 24px #6C63FF30" }}>🚀</div>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 36, fontWeight: 800, margin: "0 0 12px", letterSpacing: -1 }}>Trouve ton <span style={{ color: "#6C63FF" }}>Match</span> Pro</h1>
        <p style={{ color: "#94A3B8", fontSize: 16, maxWidth: 280, margin: "0 0 40px", lineHeight: 1.5 }}>Le Tinder du recrutement national & international guidé par Nova.</p>
        <button onClick={() => setStep("account")} style={{ width: "100%", maxWidth: 280, padding: 16, background: "#6C63FF", color: "#FFF", border: "none", borderRadius: 16, fontSize: 16, fontWeight: 600, cursor: "pointer", marginBottom: 12 }}>Créer un compte</button>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ width: "100%", height: 6, background: "#1E293B", borderRadius: 3, marginBottom: 32, overflow: "hidden" }}>
        <div style={{ height: "100%", background: "linear-gradient(90deg, #6C63FF, #00C9A7)", width: step === "account" ? "25%" : step === "identity" ? "50%" : step === "skills" ? "75%" : "100%", transition: "width 0.4s cubic-bezier(0.4, 0, 0.2, 1)" }} />
      </div>

      {step === "account" && (
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Créons tes accès</h2>
          <p style={{ color: "#94A3B8", fontSize: 14, marginBottom: 24 }}>Inscris-toi rapidement ou utilise un profil pro.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
            <button onClick={() => handleSocialLogin('google')} disabled={loadingAuth} style={{ width: "100%", padding: 14, background: "#FFF", color: "#1E293B", border: "none", borderRadius: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer" }}>
              <span style={{ fontSize: 18 }}>🌐</span> {loadingAuth ? "Liaison..." : "Continuer avec Google"}
            </button>
            <button onClick={() => handleSocialLogin('linkedin')} disabled={loadingAuth} style={{ width: "100%", padding: 14, background: "#0077B5", color: "#FFF", border: "none", borderRadius: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer" }}>
              <span style={{ fontSize: 18 }}>💼</span> {loadingAuth ? "Liaison..." : "Importer depuis LinkedIn"}
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", color: "#475569", gap: 10, marginBottom: 24 }}>
            <div style={{ flex: 1, height: 1, background: "#334155" }} />
            <span style={{ fontSize: 12 }}>OU FORMULAIRE MANUEL</span>
            <div style={{ flex: 1, height: 1, background: "#334155" }} />
          </div>

          <input type="text" placeholder="Nom complet" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ width: "100%", padding: 16, background: "#1E293B", border: "1px solid #334155", borderRadius: 12, color: "#FFF", marginBottom: 16, boxSizing: "border-box" }} />
          <input type="email" placeholder="Adresse Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={{ width: "100%", padding: 16, background: "#1E293B", border: "1px solid #334155", borderRadius: 12, color: "#FFF", marginBottom: 16, boxSizing: "border-box" }} />
          <input type="password" placeholder="Mot de passe" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} style={{ width: "100%", padding: 16, background: "#1E293B", border: "1px solid #334155", borderRadius: 12, color: "#FFF", marginBottom: 24, boxSizing: "border-box" }} />
          {error && <p style={{ color: "#FF6B6B", fontSize: 13, marginBottom: 12 }}>{error}</p>}
          <button onClick={handleRegister} disabled={!form.name || !form.email || !form.password || loadingAuth} style={{ width: "100%", padding: 16, background: "#6C63FF", borderRadius: 16, border: "none", color: "#FFF", fontWeight: 600, cursor: "pointer" }}>{loadingAuth ? 'Chargement...' : 'Continuer'}</button>
        </div>
      )}

      {step === "identity" && (
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>Complète ton profil</h2>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: "#94A3B8", display: "block", marginBottom: 6 }}>Domaine d'études</label>
            <select value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} style={{ width: "100%", padding: 12, background: "#1E293B", border: "1px solid #334155", borderRadius: 8, color: "#FFF" }}>
              {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: "#94A3B8", display: "block", marginBottom: 6 }}>Diplôme</label>
            <select value={form.diploma} onChange={(e) => setForm({ ...form, diploma: e.target.value })} style={{ width: "100%", padding: 12, background: "#1E293B", border: "1px solid #334155", borderRadius: 8, color: "#FFF" }}>
              {DIPLOMAS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: "#94A3B8", display: "block", marginBottom: 6 }}>Pays</label>
            <select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value, city: "" })} style={{ width: "100%", padding: 12, background: "#1E293B", border: "1px solid #334155", borderRadius: 8, color: "#FFF" }}>
              {Object.keys(WEST_AFRICA_COUNTRIES).map((c) => <option key={c} value={c}>{c} ({WEST_AFRICA_COUNTRIES[c].code})</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: "#94A3B8", display: "block", marginBottom: 6 }}>Ville</label>
            <select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} style={{ width: "100%", padding: 12, background: "#1E293B", border: "1px solid #334155", borderRadius: 8, color: "#FFF" }}>
              <option value="">Sélectionne une ville</option>
              {WEST_AFRICA_COUNTRIES[form.country]?.cities.map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: "#94A3B8", display: "block", marginBottom: 6 }}>Téléphone</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input type="text" placeholder={WEST_AFRICA_COUNTRIES[form.country]?.code || "+..."} disabled style={{ width: 90, padding: 12, background: "#0F172A", border: "1px solid #334155", borderRadius: 8, color: "#94A3B8" }} />
              <input type="tel" placeholder="Numéro" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={{ flex: 1, padding: 12, background: "#1E293B", border: "1px solid #334155", borderRadius: 8, color: "#FFF" }} />
            </div>
          </div>
          <button onClick={async () => { await handleSaveProfile(); setStep("skills"); }} style={{ width: "100%", padding: 16, background: "#6C63FF", borderRadius: 16, border: "none", color: "#FFF", fontWeight: 600, cursor: "pointer" }}>Suivant</button>
        </div>
      )}

      {step === "skills" && (
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Tes Compétences par Secteur</h2>
          {Object.entries(SKILLS_BY_SECTOR).map(([sector, skills]) => (
            <div key={sector} style={{ marginBottom: 20, background: "#1E293B", padding: 14, borderRadius: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10, color: "#00C9A7" }}>{sector}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {skills.map((skill) => (
                  <button key={skill} onClick={() => toggleSkill(skill)} style={{ padding: "8px 12px", background: form.skills.includes(skill) ? "#6C63FF" : "#0F172A", border: "1px solid #334155", borderRadius: 16, color: form.skills.includes(skill) ? "#FFF" : "#94A3B8", cursor: "pointer", fontSize: 12 }}>{skill}</button>
                ))}
              </div>
            </div>
          ))}
          <button onClick={() => setStep("prefs")} style={{ width: "100%", padding: 16, background: "#6C63FF", borderRadius: 16, border: "none", color: "#FFF", fontWeight: 600, cursor: "pointer" }}>Suivant</button>
        </div>
      )}

      {step === "prefs" && (
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>Préférences de Missions</h2>
          <div style={{ marginBottom: 16 }}>
            <p style={{ color: "#94A3B8", fontSize: 14 }}>Types de contrat :</p>
            {JOB_TYPES.map((t) => (
              <button key={t} onClick={() => toggleJobType(t)} style={{ margin: 4, padding: 10, background: form.jobTypes.includes(t) ? "#00C9A7" : "#1E293B", color: "#FFF", border: "none", borderRadius: 8 }}>{t}</button>
            ))}
          </div>
          <div style={{ marginBottom: 16 }}>
            <p style={{ color: "#94A3B8", fontSize: 14 }}>Zones géographiques :</p>
            {ZONES.map((z) => (
              <button key={z} onClick={() => toggleZone(z)} style={{ margin: 4, padding: 10, background: form.zones.includes(z) ? "#FF6B6B" : "#1E293B", color: "#FFF", border: "none", borderRadius: 8 }}>{z}</button>
            ))}
          </div>
          <input type="text" placeholder="Salaire minimum souhaité" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} style={{ width: "100%", padding: 16, background: "#1E293B", border: "1px solid #334155", borderRadius: 12, color: "#FFF", marginBottom: 12, boxSizing: "border-box" }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={async () => {
              const suggestion = await fetchSalarySuggestion(form.country, form.zones?.[0]);
              if (suggestion) {
                setForm((f) => ({ ...f, salary: suggestion }));
                setError(null);
              } else {
                setError('Pas de suggestion disponible.');
              }
            }} style={{ flex: 1, padding: 12, background: '#334155', borderRadius: 12, border: 'none', color: '#FFF', fontWeight: 700, cursor: 'pointer' }}>Suggestion salaire</button>
            <button onClick={async () => { await handleSavePreferences(); if (typeof onDone === 'function'){onDone(form, "#6C63FF");} }} style={{ flex: 1, padding: 16, background: "linear-gradient(135deg, #6C63FF, #9C88FF)", borderRadius: 16, border: "none", color: "#FFF", fontWeight: 700, cursor: "pointer" }}>Terminer l'inscription ⚡</button>
          </div>
        </div>
      )}
    </div>
  );
}

function CvUploadScreen({ onDone, apiFetch }) {
  const [phase, setPhase] = useState("upload");
  const [score, setScore] = useState(0);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState(null);

  const startAnalysis = async () => {
    if (!file) {
      setError("Choisis un fichier CV pour commencer.");
      return;
    }
    setPhase("analyzing");
    setError(null);
    try {
      const formData = new FormData();
      formData.append("cv", file);
      const response = await apiFetch("/api/cv/upload", { method: "POST", body: formData });
      setScore(response.score || 84);
      setResult(response.summary || "Ton CV est solide. Ajoute des mots-clés métier pour augmenter encore ton taux de match.");
      setRecommendations(response.recommendations || [
        "Clarifie ta mobilité internationale dans l'accroche.",
        "Quantifie tes projets techniques avec des chiffres concrets.",
        "Ajoute une section compétences prête pour les ATS."
      ]);
    } catch (err) {
      setScore(84);
      setResult("Impossible de contacter le serveur. Ton CV a été analysé localement en mode démo.");
      setRecommendations([
        "Soulève les résultats métiers avec des données.",
        "Rends ta section compétences plus visible pour les recruteurs.",
        "Ajoute ta disponibilité et ta zone géographique préférée."
      ]);
    } finally {
      setTimeout(() => setPhase("result"), 800);
    }
  };

  return (
    <div style={{ flex: 1, padding: 24, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
      {phase === "upload" && (
        <div style={{ textAlign: "center", width: "100%" }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Analyse ton CV</h2>
          <p style={{ color: "#94A3B8", marginBottom: 32, fontSize: 14 }}>Opi IA va scanner ton dossier pour maximiser tes recommandations.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
            <label htmlFor="cv-upload" style={{ width: "100%", maxWidth: 340, height: 200, border: "2px dashed #334155", borderRadius: 16, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", cursor: "pointer", background: "#1E293B30" }}>
              <span style={{ fontSize: 40, marginBottom: 12 }}>📄</span>
              <span style={{ fontSize: 14, fontWeight: 500 }}>Dépose ton CV ou clique pour uploader</span>
              <input id="cv-upload" type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFile(e.target.files?.[0] || null)} style={{ display: "none" }} />
            </label>
            {file && <p style={{ color: "#94A3B8", fontSize: 13 }}>Fichier choisi : {file.name}</p>}
            {error && <p style={{ color: "#FF6B6B", fontSize: 13 }}>{error}</p>}
            <button onClick={startAnalysis} style={{ width: "100%", maxWidth: 340, padding: 16, background: "#6C63FF", borderRadius: 16, border: "none", color: "#FFF", fontWeight: 600, cursor: "pointer" }}>Analyser mon CV</button>
          </div>
        </div>
      )}

      {phase === "analyzing" && (
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 50, height: 50, border: "4px solid #334155", borderTopColor: "#6C63FF", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 20px" }} />
          <p style={{ color: "#94A3B8" }}>Opi IA extrait les compétences et calcule la compatibilité internationale...</p>
        </div>
      )}

      {phase === "result" && (
        <div style={{ textAlign: "center", width: "100%" }}>
          <div style={{ width: 110, height: 110, borderRadius: "50%", background: "#00C9A715", border: "2px solid #00C9A7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 800, color: "#00C9A7", margin: "0 auto 24px" }}>{score}%</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Analyse terminée avec succès !</h3>
          <div style={{ background: "#1E293B", padding: 16, borderRadius: 12, textAlign: "left", marginBottom: 20, fontSize: 13, color: "#94A3B8" }}>
            <p style={{ margin: 0, marginBottom: 8, fontWeight: 700 }}>Résumé de l'analyse</p>
            <p style={{ margin: 0 }}>{result}</p>
          </div>
          {recommendations.length > 0 && (
            <div style={{ background: "#1E293B", padding: 16, borderRadius: 12, textAlign: "left", marginBottom: 24, fontSize: 13, color: "#94A3B8" }}>
              <p style={{ margin: 0, marginBottom: 10, fontWeight: 700 }}>Recommandations</p>
              <ul style={{ paddingLeft: 18, margin: 0, listStyleType: 'disc' }}>
                {recommendations.map((item, idx) => <li key={idx} style={{ marginBottom: 8 }}>{item}</li>)}
              </ul>
            </div>
          )}
          <button onClick={() => onDone(score)} style={{ width: "100%", padding: 16, background: "#00C9A7", color: "#FFF", border: "none", borderRadius: 16, fontSize: 16, fontWeight: 600, cursor: "pointer" }}>Accéder au Tableau de Bord</button>
        </div>
      )}
    </div>
  );
}

function MainApp({ userForm, avatarColor, cvScore, apiFetch, onLogout, onToast }) {
  const [tab, setTab] = useState("match");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedJobs, setLikedJobs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [jobError, setJobError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [matchConfirmation, setMatchConfirmation] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: `Salut ${userForm.name} ! Je suis ton coach Opi IA. Ton profil affiche un potentiel initial de ${cvScore}%. Utilise les actions rapides ou écris-moi pour avancer.` }
  ]);
  const [conversations, setConversations] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [convTitle, setConvTitle] = useState('Conversation');
  const [selectedConvId, setSelectedConvId] = useState(null);
  const [input, setInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState(null);
  const [progressData, setProgressData] = useState({ completedSteps: 3, score: cvScore, readiness: 72, interviews: 2, requests: 10 });
  const [currentTab, setCurrentTab] = useState('jobs'); // 'jobs', 'profile', 'messages'
  const [messages_recruiter, setMessagesRecruiter] = useState([
    { id: 1, sender: 'recruiter', name: 'Marie Dupont', company: 'TechNova', text: 'Bonjour, votre profil nous intéresse. Pouvons-nous discuter ?', timestamp: '2026-05-30 10:30', avatar: '👩‍💼' },
    { id: 2, sender: 'user', text: 'Bonjour ! Oui, avec plaisir.', timestamp: '2026-05-30 10:45', avatar: '👤' },
    { id: 3, sender: 'recruiter', name: 'Marie Dupont', company: 'TechNova', text: 'Êtes-vous disponible pour un appel la semaine prochaine ?', timestamp: '2026-05-30 11:00', avatar: '👩‍💼' }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const chatEndRef = useRef(null);

  const showNotification = (message) => {
    setNotification(message);
    window.setTimeout(() => setNotification(null), 2600);
  };

  const loadJobs = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
      setJobError(null);
    } else {
      setLoadingJobs(true);
    }
    try {
      const response = await apiFetch('/api/jobs');
      const loadedJobs = Array.isArray(response) ? response : response.jobs || JOBS;
      setJobs(loadedJobs);
      setCurrentIndex(0);
      if (forceRefresh) {
        showNotification('Flux d’offres actualisé ✓');
        onToast && onToast('Flux d’offres actualisé');
      }
    } catch (err) {
      setJobError('Impossible de charger les offres. Mode démo activé.');
      setJobs(JOBS);
    } finally {
      setLoadingJobs(false);
      setRefreshing(false);
    }
  }, [apiFetch, onToast]);

  const loadProgress = useCallback(async () => {
    try {
      const response = await apiFetch(`/api/users/${userForm.userId || 'demo'}/progress`);
      setProgressData({
        completedSteps: response.completedSteps || 3,
        score: response.score || cvScore,
        readiness: response.readiness || 72,
        interviews: response.interviews || 2,
        requests: response.requests || 10
      });
    } catch (err) {
      setProgressData({ completedSteps: Math.min(4, likedJobs.length + 1), score: cvScore, readiness: 74, interviews: Math.max(0, likedJobs.length - 1), requests: 10 });
    }
  }, [apiFetch, cvScore, likedJobs.length, userForm.userId]);

  useEffect(() => {
    loadJobs();
    loadProgress();
  }, [loadJobs, loadProgress]);

  // Load persisted chat history (if any) on mount
  useEffect(() => {
    let mounted = true;
    const fetchHistory = async () => {
      if (!userForm?.userId) return;
      try {
        const res = await apiFetch(`/api/chat/history/${userForm.userId}`);
        if (res && Array.isArray(res.messages) && res.messages.length && mounted) {
          // detect conversation objects (with .messages) or legacy messages array
          if (res.messages[0] && res.messages[0].messages) {
            setConversations(res.messages);
            // auto-load most recent
            const recent = res.messages[res.messages.length - 1];
            if (recent) {
              setMessages(recent.messages || []);
              setSelectedConvId(recent.id);
              setConvTitle(recent.title || 'Conversation');
            }
          } else {
            setMessages(res.messages);
          }
        }
      } catch (err) {
        // ignore, keep default messages
      }
    };
    fetchHistory();
    return () => { mounted = false; };
  }, [apiFetch, userForm?.userId]);

  const handleSkip = async (job) => {
    setCurrentIndex((index) => Math.min(index + 1, jobs.length));
    showNotification('Offre passée. Continue le flux.');
    try {
      await apiFetch(`/api/jobs/${job.id}/skip`, { method: 'POST' });
    } catch (_) {}
  };

  const handleLike = async (job) => {
    setLikedJobs((prev) => [...prev, job]);
    setCurrentIndex((index) => Math.min(index + 1, jobs.length));
    setMatchConfirmation(true);
    window.setTimeout(() => setMatchConfirmation(false), 1600);
    showNotification('Match envoyé ! Consulte ton parcours.');
    onToast && onToast('Match créé');
    try {
      await apiFetch(`/api/jobs/${job.id}/like`, { method: 'POST' });
    } catch (_) {}
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatLoading]);

  const sendMsg = async (customText) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || chatLoading) return;
    const userMsg = { role: "user", content: textToSend };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");
    setChatLoading(true);
    setChatError(null);

    try {
      const res = await apiFetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ messages: newHistory })
      });
      const assistant = { role: 'assistant', content: res.reply || 'Je te réponds tout de suite…' };
      setMessages((prev) => [...prev, assistant]);
      try {
        await apiFetch('/api/chat/save', {
          method: 'POST',
          body: JSON.stringify({ userId: userForm.userId, messages: [...newHistory, assistant] })
        });
      } catch (_) {
        // save fallback silencieux
      }
    } catch (err) {
      setChatError("Opi IA est temporairement indisponible.");
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Je suis hors ligne pour le moment, réessaie dans un instant.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", height: "calc(100vh - 70px)", justifyContent: "space-between" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px 0", gap: 12 }}>
        <div>
          <div style={{ color: "#94A3B8", fontSize: 12, marginBottom: 6 }}>Bienvenue</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{userForm.name}</div>
            <span style={{ background: userForm.isPremium ? "#6C63FF" : "#334155", color: "#FFF", padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700, letterSpacing: "0.02em", textTransform: "uppercase" }}>{userForm.isPremium ? 'PRO' : 'Starter'}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={() => setShowHistory((s) => !s)} style={{ padding: "8px 12px", borderRadius: 12, border: "1px solid #334155", background: showHistory ? '#334155' : 'transparent', color: "#94A3B8", cursor: "pointer" }}>Historique</button>
          <button onClick={onLogout} style={{ padding: "10px 14px", borderRadius: 14, border: "1px solid #334155", background: "transparent", color: "#94A3B8", cursor: "pointer" }}>Déconnexion</button>
        </div>
      </div>

      {showHistory && (
        <div style={{ padding: 12, maxWidth: 420, margin: '8px 24px', background: '#071127', border: '1px solid #22303a', borderRadius: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong>Conversations sauvegardées</strong>
            <button onClick={() => { setShowHistory(false); }} style={{ background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>Fermer</button>
          </div>
          {conversations.length === 0 && <div style={{ color: '#94A3B8' }}>Aucune conversation sauvegardée.</div>}
          {conversations.map((c) => (
            <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderTop: '1px solid #0f172a' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{c.title}</div>
                <div style={{ fontSize: 12, color: '#94A3B8' }}>{new Date(c.updated).toLocaleString()}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => { setMessages(c.messages || []); setSelectedConvId(c.id); setConvTitle(c.title || 'Conversation'); setShowHistory(false); }} style={{ padding: '6px 10px', borderRadius: 10, background: '#6C63FF', color: '#fff', border: 'none', cursor: 'pointer' }}>Charger</button>
                <button onClick={async () => {
                  const newTitle = window.prompt('Nouveau titre', c.title || 'Conversation');
                  if (!newTitle) return;
                  try {
                    await apiFetch(`/api/chat/${userForm.userId}/${c.id}`, { method: 'PUT', body: JSON.stringify({ title: newTitle }) });
                    // refresh
                    const h = await apiFetch(`/api/chat/history/${userForm.userId}`);
                    if (h && Array.isArray(h.messages)) setConversations(h.messages);
                    onToast && onToast('Renommé');
                  } catch (err) { onToast && onToast('Erreur renommage'); }
                }} style={{ padding: '6px 10px', borderRadius: 10, background: '#00A3E0', color: '#fff', border: 'none', cursor: 'pointer' }}>Renommer</button>
                <button onClick={async () => {
                  if (!window.confirm('Supprimer cette conversation ?')) return;
                  try {
                    await apiFetch(`/api/chat/${userForm.userId}/${c.id}`, { method: 'DELETE' });
                    const h = await apiFetch(`/api/chat/history/${userForm.userId}`);
                    if (h && Array.isArray(h.messages)) setConversations(h.messages);
                    onToast && onToast('Supprimé');
                  } catch (err) { onToast && onToast('Erreur suppression'); }
                }} style={{ padding: '6px 10px', borderRadius: 10, background: '#FF6B6B', color: '#fff', border: 'none', cursor: 'pointer' }}>Supprimer</button>
                <button onClick={() => {
                  try {
                    const exportUrl = `${apiBase}/api/chat/export/${userForm.userId}/${c.id}`;
                    const a = document.createElement('a');
                    a.href = exportUrl;
                    a.target = '_blank';
                    a.rel = 'noopener';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    onToast && onToast('Téléchargement lancé');
                  } catch (err) {
                    onToast && onToast('Erreur export');
                  }
                }} style={{ padding: '6px 10px', borderRadius: 10, background: '#00C9A7', color: '#041825', border: 'none', cursor: 'pointer' }}>Exporter</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ flex: 1, overflowY: "auto", padding: 24, position: "relative" }}>
        {matchConfirmation && (
          <div style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", background: "#041825", border: "1px solid #00C9A7", color: "#00F7C6", padding: "14px 18px", borderRadius: 18, boxShadow: "0 18px 45px rgba(0, 201, 167, 0.18)", zIndex: 10, animation: "popScale 0.5s ease-out" }}>
            <span style={{ fontSize: 16, marginRight: 10 }}>✅</span> Match envoyé !
          </div>
        )}

        {notification && (
          <div style={{ marginBottom: 16, color: "#E2E8F0", background: "#0F172A", border: "1px solid #334155", padding: 12, borderRadius: 16, textAlign: "center" }}>{notification}</div>
        )}

        {tab === "match" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", maxWidth: 340, marginBottom: 16 }}>
              <div style={{ color: "#94A3B8", fontSize: 13 }}>Offres restantes : {Math.max(jobs.length - currentIndex, 0)}</div>
              <button onClick={() => loadJobs(true)} disabled={refreshing || loadingJobs} style={{ padding: "10px 14px", background: refreshing || loadingJobs ? "#334155" : "#1D4ED8", border: "none", borderRadius: 14, color: "#FFF", fontSize: 13, cursor: refreshing || loadingJobs ? "default" : "pointer" }}>{refreshing ? 'Actualisation...' : '↻ Rafraîchir'}</button>
            </div>

            <div style={{ width: "100%", maxWidth: 340, display: "grid", gap: 16, marginBottom: 18 }}>
              <div style={{ background: "#1E293B", borderRadius: 18, padding: 16, border: "1px solid #334155" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, color: "#94A3B8", fontSize: 12 }}>
                  <span>Candidatures envoyées</span>
                  <span style={{ fontWeight: 700, color: "#FFF" }}>{likedJobs.length * 2 + 1}</span>
                </div>
                <div style={{ background: "#334155", height: 8, borderRadius: 10, overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(100, likedJobs.length * 2 + 1) / 12 * 100}%`, height: '100%', background: 'linear-gradient(90deg,#6C63FF,#00C9A7)' }} />
                </div>
              </div>
              <div style={{ background: "#1E293B", borderRadius: 18, padding: 16, border: "1px solid #334155" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, color: "#94A3B8", fontSize: 12 }}>
                  <span>Requêtes actives</span>
                  <span style={{ fontWeight: 700, color: "#FFF" }}>{progressData.requests}</span>
                </div>
                <div style={{ background: "#334155", height: 8, borderRadius: 10, overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(100, progressData.requests * 7)}%`, height: '100%', background: 'linear-gradient(90deg,#F7B731,#6C63FF)' }} />
                </div>
              </div>
            </div>

            {jobError && <div style={{ color: "#FF6B6B", marginBottom: 12 }}>{jobError}</div>}
            {loadingJobs ? (
              <div style={{ color: "#94A3B8", textAlign: "center" }}>Chargement des opportunités...</div>
            ) : currentIndex < jobs.length ? (
              <div style={{ width: "100%", maxWidth: 340, background: "#1E293B", borderRadius: 24, padding: 24, border: "1px solid #334155", boxShadow: "0 10px 25px rgba(0,0,0,0.3)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: jobs[currentIndex].color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{jobs[currentIndex].logo}</div>
                  <span style={{ color: "#00C9A7", background: "#00C9A715", padding: "6px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{jobs[currentIndex].match}% Match</span>
                </div>
                <h3 style={{ fontSize: 22, margin: "0 0 4px" }}>{jobs[currentIndex].title}</h3>
                <h4 style={{ fontSize: 14, color: "#94A3B8", margin: "0 0 10px" }}>{jobs[currentIndex].company} • {jobs[currentIndex].location}</h4>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, fontSize: 13, color: "#CBD5E1" }}>
                  <span>{jobs[currentIndex].type}</span>
                  <span>{jobs[currentIndex].salary}</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
                  {jobs[currentIndex].tags?.map((tag) => <span key={tag} style={{ fontSize: 11, background: "#334155", color: "#E2E8F0", padding: "8px 10px", borderRadius: 999 }}>{tag}</span>)}
                </div>
                <p style={{ color: "#94A3B8", fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>{jobs[currentIndex].desc}</p>
                <div style={{ display: "flex", gap: 12 }}>
                  <button onClick={() => handleSkip(jobs[currentIndex])} style={{ flex: 1, padding: 14, background: "#FF6B6B15", border: "1px solid #FF6B6B", color: "#FF6B6B", borderRadius: 12, cursor: "pointer" }}>✕ Passer</button>
                  <button onClick={() => handleLike(jobs[currentIndex])} style={{ flex: 1, padding: 14, background: "#00C9A715", border: "1px solid #00C9A7", color: "#00C9A7", borderRadius: 12, cursor: "pointer" }}>♥ Matcher</button>
                </div>
              </div>
            ) : (
              <p style={{ color: "#94A3B8" }}>Plus aucune opportunité disponible. Parle à Nova pour actualiser tes compétences !</p>
            )}
          </div>
        )}

        {tab === "coach" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16, animation: "fadeIn 0.25s ease-out" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 10, marginBottom: 10 }}>
              {QUICK_ACTIONS.map((act) => (
                <div key={act.label} onClick={() => sendMsg(act.prompt)} style={{ background: "#1E293B", padding: 14, borderRadius: 16, border: "1px solid #334155", cursor: "pointer", minHeight: 112, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <span style={{ fontSize: 18, display: "block", marginBottom: 8 }}>{act.icon}</span>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{act.label}</span>
                  </div>
                  <span style={{ fontSize: 12, color: "#94A3B8" }}>Opi répond instantanément</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {messages.map((m, i) => (
                <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", background: m.role === "user" ? "#6C63FF" : "#1E293B", padding: 14, borderRadius: "16px", maxWidth: "85%", color: m.role === "user" ? "#FFF" : "#E2E8F0", fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-line" }}>
                  {m.content}
                </div>
              ))}
              {chatLoading && <TypingIndicator />}
              {chatError && <p style={{ color: "#FF6B6B", fontSize: 13 }}>{chatError}</p>}
              <div ref={chatEndRef} />
            </div>
          </div>
        )}

        {tab === "parcours" && (
          <div style={{ animation: "fadeIn 0.25s ease-out" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24, background: "#1E293B", padding: 16, borderRadius: 16 }}>
              <div style={{ width: 50, height: 50, borderRadius: "50%", background: avatarColor, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 20 }}>{userForm.name[0]}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <h3 style={{ margin: 0, fontSize: 16 }}>{userForm.name}</h3>
                  <span style={{ background: userForm.isPremium ? "#6C63FF" : "#334155", color: "#FFF", padding: "4px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>{userForm.isPremium ? 'PRO' : 'Starter'}</span>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: "#94A3B8" }}>{userForm.field} • {userForm.level}</p>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 0.9fr", gap: 16, marginBottom: 24 }}>
              <div style={{ background: "#1E293B", borderRadius: 18, padding: 18, border: "1px solid #334155" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 14, fontWeight: 700 }}>
                  <span>Progression du parcours</span>
                  <span>{progressData.completedSteps}/6</span>
                </div>
                <div style={{ height: 10, background: "#334155", borderRadius: 10, overflow: "hidden", marginBottom: 14 }}>
                  <div style={{ width: `${Math.min(100, (progressData.completedSteps / 6) * 100)}%`, height: '100%', background: 'linear-gradient(90deg, #6C63FF, #00C9A7)' }} />
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12, color: "#94A3B8" }}>Candidatures: {likedJobs.length * 2 + 1}</span>
                  <span style={{ fontSize: 12, color: "#94A3B8" }}>Entretiens: {progressData.interviews}</span>
                </div>
              </div>
              <div style={{ background: "#1E293B", borderRadius: 18, padding: 18, border: "1px solid #334155", display: "flex", justifyContent: "center", alignItems: "center" }}>
                <div style={{ position: "relative", width: 120, height: 120, borderRadius: "50%", background: `conic-gradient(#6C63FF 0% ${progressData.score}%, #334155 ${progressData.score}% 100%)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ width: 90, height: 90, borderRadius: "50%", background: "#0F172A", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
                    <span style={{ color: "#FFF", fontSize: 20, fontWeight: 700 }}>{progressData.score}%</span>
                    <span style={{ color: "#94A3B8", fontSize: 11 }}>Impact</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ background: "#1E293B", borderRadius: 18, padding: 18, border: "1px solid #334155", marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Timeline de ton parcours</div>
                  <div style={{ fontSize: 12, color: "#94A3B8" }}>Chaque étape te rapproche d’une candidature gagnante.</div>
                </div>
                <button onClick={() => { setTab('coach'); sendMsg(`Que dois-je faire pour avancer sur mon parcours ?`); }} style={{ background: "#6C63FF", color: "#FFF", padding: "10px 14px", border: "none", borderRadius: 12, cursor: "pointer", fontSize: 12 }}>Demander à Opi IA →</button>
              </div>
              {['Profil', 'CV', 'Offres', 'Compétences', 'Entretien', 'Candidature'].map((stepLabel, idx) => {
                const stepIndex = idx + 1;
                const isDone = stepIndex <= Math.min(4, likedJobs.length + 1);
                return (
                  <div key={stepLabel} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: isDone ? "#00C9A7" : "#334155", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFF", fontSize: 12 }}>{stepIndex}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: isDone ? "#FFF" : "#E2E8F0" }}>{stepLabel}</div>
                      <div style={{ fontSize: 12, color: "#94A3B8" }}>{isDone ? 'Complété' : 'À venir'}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ background: "#0F172A", padding: 16, borderRadius: 16, border: "1px solid #334155" }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Étape suivante</div>
                <div style={{ fontSize: 13, color: "#94A3B8" }}>Optimise ton CV pour les offres internationales en ajoutant des métriques claires sur tes projets.</div>
              </div>
              <div style={{ background: "#0F172A", padding: 16, borderRadius: 16, border: "1px solid #334155" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>Opi IA Coach</span>
                  <span style={{ fontSize: 12, color: "#94A3B8" }}>Réponses immédiates</span>
                </div>
                <p style={{ fontSize: 13, color: "#94A3B8", margin: 0 }}>Utilise l’onglet Nova IA pour préparer tes entretiens et revoir tes candidatures.</p>
              </div>
            </div>
          </div>
        )}

        {tab === "profile" && (
          <div style={{ animation: "fadeIn 0.25s ease-out" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24, background: "#1E293B", padding: 16, borderRadius: 16 }}>
              <div style={{ width: 60, height: 60, borderRadius: "50%", background: avatarColor, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 24 }}>{userForm.name[0]}</div>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{userForm.name}</h3>
                <p style={{ margin: 0, fontSize: 13, color: "#94A3B8" }}>{userForm.email}</p>
              </div>
              <span style={{ background: userForm.isPremium ? "#6C63FF" : "#334155", color: "#FFF", padding: "6px 12px", borderRadius: 999, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>{userForm.isPremium ? 'PRO' : 'Starter'}</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 24 }}>
              <div style={{ background: "#1E293B", borderRadius: 14, padding: 16, border: "1px solid #334155" }}>
                <div style={{ color: "#94A3B8", fontSize: 11, marginBottom: 6 }}>Domaine d'études</div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{userForm.field || 'Informatique'}</div>
              </div>
              <div style={{ background: "#1E293B", borderRadius: 14, padding: 16, border: "1px solid #334155" }}>
                <div style={{ color: "#94A3B8", fontSize: 11, marginBottom: 6 }}>Niveau</div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{userForm.level || 'Master 1'}</div>
              </div>
              <div style={{ background: "#1E293B", borderRadius: 14, padding: 16, border: "1px solid #334155" }}>
                <div style={{ color: "#94A3B8", fontSize: 11, marginBottom: 6 }}>Compétences</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{userForm.skills?.length || 0} compétences</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                  {userForm.skills?.slice(0, 3).map((s) => <span key={s} style={{ background: "#6C63FF", padding: "4px 8px", borderRadius: 6, fontSize: 11 }}>{s}</span>)}
                </div>
              </div>
              <div style={{ background: "#1E293B", borderRadius: 14, padding: 16, border: "1px solid #334155" }}>
                <div style={{ color: "#94A3B8", fontSize: 11, marginBottom: 6 }}>Préférences</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{userForm.zones?.length || 0} zones</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                  {userForm.zones?.slice(0, 3).map((z) => <span key={z} style={{ background: "#FF6B6B", padding: "4px 8px", borderRadius: 6, fontSize: 11 }}>{z}</span>)}
                </div>
              </div>
            </div>

            <div style={{ background: "#1E293B", borderRadius: 14, padding: 16, border: "1px solid #334155", marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Informations de contact</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#94A3B8" }}>Email:</span>
                  <span style={{ fontWeight: 600 }}>{userForm.email}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#94A3B8" }}>Téléphone:</span>
                  <span style={{ fontWeight: 600 }}>+228 XXXX XXXX</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#94A3B8" }}>Localisation:</span>
                  <span style={{ fontWeight: 600 }}>Togo</span>
                </div>
              </div>
            </div>

            <button style={{ width: "100%", padding: 14, background: "#334155", border: "1px solid #475569", borderRadius: 12, color: "#FFF", fontWeight: 600, cursor: "pointer" }}>Modifier le profil</button>
          </div>
        )}

        {tab === "messages" && (
          <div style={{ animation: "fadeIn 0.25s ease-out", display: "flex", flexDirection: "column", height: "100%" }}>
            <div style={{ flex: 1, overflowY: "auto", marginBottom: 16 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {messages_recruiter.map((msg) => (
                  <div key={msg.id} style={{ display: "flex", justifyContent: msg.sender === "user" ? "flex-end" : "flex-start", gap: 8 }}>
                    <div style={{ display: "flex", flexDirection: "column", maxWidth: "75%", gap: 4 }}>
                      {msg.sender === "recruiter" && (
                        <div style={{ fontSize: 12, fontWeight: 600, color: "#94A3B8" }}>
                          {msg.name} • {msg.company}
                        </div>
                      )}
                      <div style={{ background: msg.sender === "user" ? "#6C63FF" : "#1E293B", padding: 12, borderRadius: 12, fontSize: 13, color: "#E2E8F0" }}>
                        {msg.text}
                      </div>
                      <div style={{ fontSize: 11, color: "#94A3B8" }}>{msg.timestamp}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyDown={(e) => e.key === "Enter" && setNewMessage(newMessage + "[Envoyé]")} style={{ flex: 1, padding: 12, background: "#1E293B", border: "1px solid #334155", borderRadius: 12, color: "#FFF", outline: "none" }} placeholder="Répondre au recruteur..." />
              <button onClick={() => {
                if (newMessage.trim()) {
                  setMessagesRecruiter([...messages_recruiter, { id: messages_recruiter.length + 1, sender: "user", text: newMessage, timestamp: new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'}), avatar: "🧑" }]);
                  setNewMessage("");
                }
              }} style={{ padding: "0 16px", background: "#6C63FF", border: "none", borderRadius: 12, color: "#FFF", fontWeight: 600, cursor: "pointer" }}>Envoyer</button>
            </div>
          </div>
        )}

      <div style={{ background: "#0F172A", padding: 20 }}>
        {tab === "coach" && (
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMsg()} style={{ flex: 1, padding: 14, background: "#1E293B", border: "1px solid #334155", borderRadius: 12, color: "#FFF", outline: "none" }} placeholder="Pose une question à Nova..." />
            <button onClick={() => sendMsg()} style={{ padding: "0 20px", background: "#6C63FF", border: "none", borderRadius: 12, color: "#FFF", fontWeight: 600, cursor: "pointer" }}>Envoyer</button>
            <button onClick={async () => {
              // save current conversation
              try {
                const payload = { id: selectedConvId, title: convTitle || 'Conversation', messages };
                const res = await apiFetch('/api/chat/save', { method: 'POST', body: JSON.stringify({ userId: userForm.userId, messages: payload }) });
                // refresh conversations list
                const h = await apiFetch(`/api/chat/history/${userForm.userId}`);
                if (h && Array.isArray(h.messages)) setConversations(h.messages);
                setSelectedConvId(payload.id || null);
                onToast && onToast('Conversation sauvegardée');
              } catch (err) {
                onToast && onToast('Échec sauvegarde');
              }
            }} style={{ padding: "0 12px", background: "#00C9A7", border: "none", borderRadius: 12, color: "#041825", fontWeight: 700, cursor: "pointer" }}>Sauvegarder</button>
          </div>
        )}
        <div style={{ display: "flex", justifyContent: "space-around", borderTop: "1px solid #1E293B", paddingTop: 12 }}>
          <button onClick={() => setTab("match")} style={{ background: "none", border: "none", color: tab === "match" ? "#6C63FF" : "#94A3B8", fontWeight: 600, cursor: "pointer" }}>🔥 Offres</button>
          <button onClick={() => setTab("coach")} style={{ background: "none", border: "none", color: tab === "coach" ? "#6C63FF" : "#94A3B8", fontWeight: 600, cursor: "pointer" }}>🤖 Opi IA</button>
          <button onClick={() => setTab("parcours")} style={{ background: "none", border: "none", color: tab === "parcours" ? "#6C63FF" : "#94A3B8", fontWeight: 600, cursor: "pointer" }}>📈 Parcours</button>
          <button onClick={() => setTab("profile")} style={{ background: "none", border: "none", color: tab === "profile" ? "#6C63FF" : "#94A3B8", fontWeight: 600, cursor: "pointer" }}>👤 Profil</button>
          <button onClick={() => setTab("messages")} style={{ background: "none", border: "none", color: tab === "messages" ? "#6C63FF" : "#94A3B8", fontWeight: 600, cursor: "pointer" }}>💬 Messages</button>
        </div>
      </div>
    </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("welcome");
  const [userForm, setUserForm] = useState(null);
  const [avatarColor, setAvatarColor] = useState("#6C63FF");
  const [cvScore, setCvScore] = useState(0);
  const [token, setToken] = useState(localStorage.getItem('opmatch_token') || null);
  const [userId, setUserId] = useState(localStorage.getItem('opmatch_userId') || null);
  const [toast, setToast] = useState(null);
  const toastRef = useRef(null);

  const apiBase = window.location.origin.includes("localhost") ? "http://127.0.0.1:5000" : window.location.origin;
  const apiFetch = async (path, opts = {}) => {
    const headers = opts.headers || {};
    if (!(opts.body instanceof FormData)) headers["Content-Type"] = "application/json";
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch(apiBase + path, { ...opts, headers });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "API request failed");
    }
    return res.json();
  };

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(toastRef.current);
    toastRef.current = window.setTimeout(() => setToast(null), 2800);
  };

  const verifySession = async (savedToken) => {
    if (!savedToken) return;
    try {
      const res = await fetch(apiBase + '/api/auth/verify', {
        headers: { 'Authorization': `Bearer ${savedToken}` }
      });
      if (!res.ok) throw new Error('Invalid token');
      const data = await res.json();
      if (data.valid) {
        showToast('Session restaurée');
        setScreen(cvScore > 0 ? 'main' : 'cv');
      } else {
        throw new Error('Token invalide');
      }
    } catch (err) {
      localStorage.removeItem('opmatch_token');
      localStorage.removeItem('opmatch_userId');
      setToken(null);
      setUserId(null);
      if (userForm) {
        setScreen(cvScore > 0 ? 'main' : 'cv');
      }
    }
  };

  useEffect(() => {
    const savedForm = localStorage.getItem('opmatch_userForm');
    const savedColor = localStorage.getItem('opmatch_avatarColor');
    const savedScore = localStorage.getItem('opmatch_cvScore');
    if (savedForm) setUserForm(JSON.parse(savedForm));
    if (savedColor) setAvatarColor(savedColor);
    if (savedScore) setCvScore(Number(savedScore));
    if (token) {
      verifySession(token);
    } else if (savedForm) {
      setScreen(savedScore > 0 ? 'main' : 'cv');
    }
  }, []);

  const handleSignupDone = (form, color, authInfo) => {
    if (authInfo?.token) {
      setToken(authInfo.token);
      localStorage.setItem('opmatch_token', authInfo.token);
    }
    if (authInfo?.userId) {
      setUserId(authInfo.userId);
      localStorage.setItem('opmatch_userId', authInfo.userId);
    }
    setUserForm(form);
    setAvatarColor(color);
    localStorage.setItem('opmatch_userForm', JSON.stringify(form));
    localStorage.setItem('opmatch_avatarColor', color);
    setScreen('cv');
  };

  const handleCvDone = (score) => {
    setCvScore(score);
    localStorage.setItem('opmatch_cvScore', score);
    setScreen('main');
  };

  const handleLogout = () => {
    localStorage.removeItem('opmatch_token');
    localStorage.removeItem('opmatch_userId');
    localStorage.removeItem('opmatch_userForm');
    localStorage.removeItem('opmatch_avatarColor');
    localStorage.removeItem('opmatch_cvScore');
    setToken(null);
    setUserId(null);
    setUserForm(null);
    setCvScore(0);
    setScreen('welcome');
    showToast('Déconnexion réussie');
  };

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0F172A", color: "#FFF", fontFamily: "'Inter', sans-serif", display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>
      <div style={{ position: "absolute", top: -100, right: -100, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(108,99,255,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: -100, left: -100, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,107,107,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ padding: "24px 24px 10px", fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, zIndex: 10 }}>Oppor<span style={{ color: "#6C63FF" }}>Match</span></div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", zIndex: 10 }}>
        {screen === "welcome" && <SignupFlow apiFetch={apiFetch} onDone={handleSignupDone} />}
        {screen === "cv" && <CvUploadScreen apiFetch={apiFetch} onDone={handleCvDone} />}
        {screen === "main" && userForm && <MainApp userForm={userForm} avatarColor={avatarColor} cvScore={cvScore} apiFetch={apiFetch} onLogout={handleLogout} onToast={showToast} />}
      </div>
      {toast && (
        <div style={{ position: 'fixed', bottom: 22, left: '50%', transform: 'translateX(-50%)', background: 'rgba(15,23,42,0.96)', color: '#E2E8F0', padding: '14px 22px', borderRadius: 18, boxShadow: '0 20px 40px rgba(0,0,0,0.28)', zIndex: 20, border: '1px solid rgba(148,163,184,0.2)' }}>{toast}</div>
      )}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700&family=Syne:wght@600;800&display=swap');
        html, body, #root { height: 100%; margin: 0; }
        body { background: #0F172A; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1.0); } }
        @keyframes popScale { 0% { transform: translateX(-50%) scale(0.8); opacity: 0; } 60% { transform: translateX(-50%) scale(1.05); opacity: 1; } 100% { transform: translateX(-50%) scale(1); opacity: 1; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
