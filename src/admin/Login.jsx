import React, { useState } from 'react';
import { Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { db, ADMIN_ROLE } from './client';

const qrSrc = (value) => {
  if (!value) return null;
  if (value.startsWith('data:')) return value;
  if (value.trim().startsWith('<svg')) return `data:image/svg+xml;utf8,${encodeURIComponent(value)}`;
  return value;
};

// Email + password, then a TOTP code (2FA). The first time, it shows a QR to add UBD to an
// authenticator app. RLS lets data through only for the admin role at aal2.
const Login = ({ onDone }) => {
  const [step, setStep] = useState('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [factorId, setFactorId] = useState(null);
  const [qr, setQr] = useState(null);
  const [secret, setSecret] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const startMfa = async () => {
    const { data: aal } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.currentLevel === 'aal2') return onDone();
    const { data: factors, error: listError } = await db.auth.mfa.listFactors();
    if (listError) throw listError;
    const existing = factors?.totp?.[0];
    if (existing) {
      setFactorId(existing.id);
      setStep('verify');
      return undefined;
    }
    const { data: enrolled, error: enrollError } = await db.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'UBD admin' });
    if (enrollError) throw enrollError;
    setFactorId(enrolled.id);
    setQr(qrSrc(enrolled.totp?.qr_code));
    setSecret(enrolled.totp?.secret || null);
    setStep('enroll');
    return undefined;
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data, error: signInError } = await db.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) throw new Error('Λάθος email ή κωδικός.');
      if (data.user?.app_metadata?.role !== ADMIN_ROLE) {
        await db.auth.signOut();
        throw new Error('Αυτός ο λογαριασμός δεν έχει πρόσβαση.');
      }
      await startMfa();
    } catch (err) {
      setError(err.message || 'Κάτι πήγε στραβά.');
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data: challenge, error: challengeError } = await db.auth.mfa.challenge({ factorId });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await db.auth.mfa.verify({ factorId, challengeId: challenge.id, code: code.trim() });
      if (verifyError) throw new Error('Λάθος κωδικός, δοκίμασε ξανά.');
      onDone();
    } catch (err) {
      setError(err.message || 'Κάτι πήγε στραβά.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-login">
      <div className="lux-card adm-login__card">
        <img src="https://i.imgur.com/I7mGxrV.png" alt="UBD" className="adm-login__logo" />
        {step === 'password' ? (
          <form onSubmit={submitPassword} className="adm-form">
            <label className="adm-field">
              <span>Email</span>
              <div className="adm-input-icon">
                <Mail className="h-4 w-4" />
                <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </label>
            <label className="adm-field">
              <span>Κωδικός</span>
              <div className="adm-input-icon">
                <Lock className="h-4 w-4" />
                <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
            </label>
            {error ? <p className="adm-error">{error}</p> : null}
            <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Είσοδος
            </button>
          </form>
        ) : (
          <form onSubmit={submitCode} className="adm-form">
            <p className="adm-login__hint">
              <ShieldCheck className="h-5 w-5" />
              {step === 'enroll'
                ? 'Σκάναρε το QR με το Google Authenticator (ή όποιο authenticator έχεις) και γράψε τον κωδικό.'
                : 'Γράψε τον 6ψήφιο κωδικό από το authenticator σου.'}
            </p>
            {step === 'enroll' && qr ? <img src={qr} alt="QR για το authenticator" className="adm-login__qr" /> : null}
            {step === 'enroll' && secret ? <code className="adm-login__secret">{secret}</code> : null}
            <input
              className="adm-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              autoFocus
              required
            />
            {error ? <p className="adm-error">{error}</p> : null}
            <button type="submit" className="adm-btn adm-btn--primary" disabled={busy || code.length !== 6}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Επιβεβαίωση
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
