import { useReducer, useEffect, useState } from 'react';
import { useFormReducer } from '../hooks/useFormReducer';
import { THEME, COMMON_STYLES } from '../config/styles';
import { InputField, SelectField, Button, Card } from './common/FormComponents';
import { WEST_AFRICA_COUNTRIES, DOMAINS, DIPLOMAS, SKILLS_BY_SECTOR, JOB_TYPES, ZONES } from '../constants/formData';

export function OptimizedSignupFlow({ onDone, apiFetch, setScreen }) {
  const [step, setStep] = useState("welcome");
  const form = useFormReducer({
    name: '',
    email: '',
    password: '',
    domain: 'Informatique',
    diploma: 'Licence',
    country: 'Togo',
    city: '',
    phone: '',
    profilePhoto: null,
    skills: [],
    jobTypes: [],
    zones: [],
    salary: '',
    isPremium: false
  });

  const [selectedSector, setSelectedSector] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [authData, setAuthData] = useState(null);

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePassword = (pwd) => {
    return /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(pwd);
  };

  const handleRegister = async () => {
    if (!validateEmail(form.values.email)) {
      form.setError('email', 'Email invalide');
      return;
    }
    if (!validatePassword(form.values.password)) {
      form.setError('password', 'Min 8 caractères, 1 majuscule, 1 chiffre, 1 spécial');
      return;
    }

    form.setLoading(true);
    try {
      const response = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: form.values.email,
          password: form.values.password,
          name: form.values.name
        })
      });
      setAuthData({ token: response.token, userId: response.userId });
      setStep('identity');
    } catch (err) {
      form.setError('email', 'Email déjà utilisé');
    } finally {
      form.setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      if (authData?.userId) {
        // CORRECTION : On utilise la route synchronisée
        await apiFetch(`/api/users/${authData.userId}/profile`, {
          method: 'PUT',
          body: JSON.stringify({
            firstName: form.values.name.split(' ')[0],
            lastName: form.values.name.split(' ').slice(1).join(' '),
            phone: form.values.phone,
            city: form.values.city,
            country: form.values.country,
            domain: form.values.domain,
            diploma: form.values.diploma
          })
        });
      }
      setStep('skills');
    } catch (err) {
      form.setError('general', 'Erreur lors de la sauvegarde');
    }
  };

  const handleSavePreferences = async () => {
    form.setLoading(true);
    try {
      if (authData?.userId) {
        // CORRECTION AUTOMATIQUE : Supporte à la fois l'ID dynamique ou "me"
        await apiFetch(`/api/users/${authData.userId}/preferences`, {
          method: 'PUT',
          body: JSON.stringify({
            jobTypes: form.values.jobTypes,
            zones: form.values.zones,
            minSalary: form.values.salary || 'À définir'
          })
        });
      }

      // CORRECTION DU BOUTON BLOQUÉ : On force React à changer de page de manière sécurisée
      if (typeof onDone === 'function') {
        onDone({ ...form.values, authData });
      } else if (typeof setScreen === 'function') {
        setScreen('main'); // Redirection de secours si onDone n'est pas lié
      }
    } catch (err) {
      form.setError('general', 'Erreur lors de la sauvegarde');
    } finally {
      form.setLoading(false);
    }
  };

  // Barre de progression
  const stepProgress = {
    welcome: 0,
    account: 25,
    identity: 50,
    skills: 75,
    prefs: 100
  };

  if (step === 'welcome') {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
        textAlign: 'center'
      }}>
        <div style={{
          width: 80,
          height: 80,
          borderRadius: THEME.radius.xl,
          background: 'linear-gradient(135deg, #6C63FF, #FF6B6B)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 32,
          marginBottom: 24,
          boxShadow: THEME.shadows.lg
        }}>
          🚀
        </div>
        <h1 style={{
          fontFamily: "'Syne',sans-serif",
          fontSize: 36,
          fontWeight: 800,
          margin: '0 0 12px',
          letterSpacing: -1
        }}>
          Trouve ton <span style={{ color: THEME.colors.primary }}>Match</span> Pro
        </h1>
        <p style={{
          color: THEME.colors.text.secondary,
          fontSize: 16,
          maxWidth: 280,
          margin: '0 0 40px',
          lineHeight: 1.5
        }}>
          Le Tinder du recrutement guidé par IA
        </p>
        <Button
          type="button"
          onClick={() => setStep('account')}
          style={{ width: '100%', maxWidth: 280 }}
        >
          Créer un compte
        </Button>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      {/* Barre de progression */}
      <div style={{
        width: '100%',
        height: 6,
        background: THEME.colors.bg.tertiary,
        borderRadius: THEME.radius.xs,
        marginBottom: 32,
        overflow: 'hidden'
      }}>
        <div style={{
          height: '100%',
          background: 'linear-gradient(90deg, #6C63FF, #00C9A7)',
          width: `${stepProgress[step]}%`,
          transition: `width ${THEME.transitions.slow}`
        }} />
      </div>

      {step === 'account' && (
        <Card>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Créons tes accès</h2>
          <p style={{ color: THEME.colors.text.secondary, fontSize: 14, marginBottom: 24 }}>
            Inscris-toi rapidement ou utilise un profil pro.
          </p>

          <InputField
            label="Nom complet"
            placeholder="Exemple: Jean Dupont"
            value={form.values.name}
            onChange={(e) => form.setField('name', e.target.value)}
            error={form.errors.name}
            touched={form.touched.name}
          />

          <InputField
            label="Adresse Email"
            type="email"
            placeholder="toi@example.com"
            value={form.values.email}
            onChange={(e) => form.setField('email', e.target.value)}
            error={form.errors.email}
            touched={form.touched.email}
          />

          <InputField
            label="Mot de passe"
            type="password"
            placeholder="Min 8 caractères"
            value={form.values.password}
            onChange={(e) => form.setField('password', e.target.value)}
            error={form.errors.password}
            touched={form.touched.password}
          />

          {form.errors.general && (
            <div style={{ background: THEME.colors.error + '20', padding: 12, borderRadius: THEME.radius.md, marginBottom: 12, color: THEME.colors.error, fontSize: 13 }}>
              {form.errors.general}
            </div>
          )}

          <Button
            type="button"
            onClick={handleRegister}
            disabled={!form.values.name || !form.values.email || !form.values.password}
            loading={form.isLoading}
            style={{ width: '100%' }}
          >
            Continuer
          </Button>
        </Card>
      )}

      {step === 'identity' && (
        <Card>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>Complète ton profil</h2>

          <SelectField
            label="Domaine d'études"
            options={DOMAINS.map(d => ({ label: d, value: d }))}
            value={form.values.domain}
            onChange={(e) => form.setField('domain', e.target.value)}
            error={form.errors.domain}
            touched={form.touched.domain}
          />

          <SelectField
            label="Diplôme"
            options={DIPLOMAS.map(d => ({ label: d, value: d }))}
            value={form.values.diploma}
            onChange={(e) => form.setField('diploma', e.target.value)}
            error={form.errors.diploma}
            touched={form.touched.diploma}
          />

          <SelectField
            label="Pays"
            options={Object.keys(WEST_AFRICA_COUNTRIES).map(c => ({
              label: `${c} (${WEST_AFRICA_COUNTRIES[c].code})`,
              value: c
            }))}
            value={form.values.country}
            onChange={(e) => form.setField('country', e.target.value)}
            error={form.errors.country}
            touched={form.touched.country}
          />

          <SelectField
            label="Ville"
            options={[
              { label: 'Sélectionne une ville', value: '' },
              ...(WEST_AFRICA_COUNTRIES[form.values.country]?.cities || []).map(city => ({
                label: city,
                value: city
              }))
            ]}
            value={form.values.city}
            onChange={(e) => form.setField('city', e.target.value)}
            error={form.errors.city}
            touched={form.touched.city}
          />

          <InputField
            label="Téléphone"
            type="tel"
            placeholder="Numéro sans le code pays"
            value={form.values.phone}
            onChange={(e) => form.setField('phone', e.target.value)}
            error={form.errors.phone}
            touched={form.touched.phone}
          />

          <Button
            type="button"
            onClick={handleSaveProfile}
            style={{ width: '100%' }}
          >
            Suivant
          </Button>
        </Card>
      )}

      {step === 'skills' && (
        <Card>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Tes Compétences</h2>
          {Object.entries(SKILLS_BY_SECTOR).map(([sector, skills]) => (
            <div key={sector} style={{ marginBottom: 20, background: THEME.colors.bg.secondary, padding: 14, borderRadius: THEME.radius.md }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 10, color: THEME.colors.success }}>
                {sector}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {skills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => form.toggleArrayItem('skills', skill)}
                    style={{
                      padding: '8px 12px',
                      background: form.values.skills.includes(skill)
                        ? THEME.colors.primary
                        : THEME.colors.bg.primary,
                      border: `1px solid ${form.values.skills.includes(skill) ? THEME.colors.primary : THEME.colors.bg.tertiary}`,
                      borderRadius: THEME.radius.full,
                      color: form.values.skills.includes(skill) ? '#FFF' : THEME.colors.text.secondary,
                      cursor: 'pointer',
                      fontSize: 12,
                      transition: `all ${THEME.transitions.fast}`
                    }}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <Button
            type="button"
            onClick={() => setStep('prefs')}
            style={{ width: '100%' }}
          >
            Suivant
          </Button>
        </Card>
      )}

      {step === 'prefs' && (
        <Card>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>Préférences de Missions</h2>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: THEME.colors.text.secondary, display: 'block', marginBottom: 6, fontWeight: 600 }}>
              Types de contrat
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {JOB_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => form.toggleArrayItem('jobTypes', t)}
                  style={{
                    padding: '10px 12px',
                    background: form.values.jobTypes.includes(t)
                      ? THEME.colors.success
                      : THEME.colors.bg.secondary,
                    border: 'none',
                    borderRadius: THEME.radius.md,
                    color: '#FFF',
                    cursor: 'pointer',
                    fontSize: 12,
                    transition: `all ${THEME.transitions.fast}`
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, color: THEME.colors.text.secondary, display: 'block', marginBottom: 6, fontWeight: 600 }}>
              Zones géographiques
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {ZONES.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => form.toggleArrayItem('zones', z)}
                  style={{
                    padding: '10px 12px',
                    background: form.values.zones.includes(z)
                      ? THEME.colors.error
                      : THEME.colors.bg.secondary,
                    border: 'none',
                    borderRadius: THEME.radius.md,
                    color: '#FFF',
                    cursor: 'pointer',
                    fontSize: 12,
                    transition: `all ${THEME.transitions.fast}`
                  }}
                >
                  {z}
                </button>
              ))}
            </div>
          </div>

          <InputField
            label="Salaire minimum souhaité"
            placeholder="Ex: 500€/mois ou 50000€/an"
            value={form.values.salary}
            onChange={(e) => form.setField('salary', e.target.value)}
            error={form.errors.salary}
            touched={form.touched.salary}
          />

          <Button
            type="button"
            onClick={handleSavePreferences}
            style={{ width: '100%' }}
            loading={form.isLoading}
          >
            Terminer l'inscription ⚡
          </Button>
        </Card>
      )}
    </div>
  );
}