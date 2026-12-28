import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import api from '../api';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

function AuthShowcase({ t }) {
  return (
    <div className="auth-showcase">
      <div>
        <div style={{ display: 'inline-flex', padding: '6px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.12)', fontSize: '0.8rem', fontWeight: 600 }}>
          <Sparkles size={14} style={{ marginInlineEnd: 6 }} /> {t('hero_badge')}
        </div>
        <h2>{t('hero_title')}</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.65, fontSize: '0.94rem' }}>
          {t('hero_subtitle')}
        </p>

        <div className="auth-showcase-list">
          <div className="auth-showcase-item">
            <ShieldCheck size={18} color="#5eead4" />
            <span>{t('auth_feature_1')}</span>
          </div>
          <div className="auth-showcase-item">
            <Sparkles size={18} color="#5eead4" />
            <span>{t('auth_feature_2')}</span>
          </div>
          <div className="auth-showcase-item">
            <KeyRound size={18} color="#5eead4" />
            <span>{t('auth_feature_3')}</span>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 28, opacity: 0.9 }}>
        <Logo />
      </div>
    </div>
  );
}

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, color: 'var(--border)', key: '' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score: 25, color: 'var(--danger)', key: 'pw_weak' };
  if (score === 2) return { score: 55, color: 'var(--warning)', key: 'pw_fair' };
  if (score === 3) return { score: 80, color: 'var(--accent)', key: 'pw_good' };
  return { score: 100, color: 'var(--success)', key: 'pw_strong' };
}

export function LoginPage() {
  const { t } = useI18n();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const submitLogin = async (targetEmail, targetPassword) => {
    setError('');
    setSuccess('');
    if (!targetEmail.trim() || !targetPassword) {
      setError(t('validation_required'));
      return;
    }
    setLoading(true);
    try {
      await login(targetEmail, targetPassword);
      setSuccess(t('login_success'));
      window.setTimeout(() => navigate('/profile'), 350);
    } catch (_err) {
      setError(t('auth_error'));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitLogin(email, password);
  };

  return (
    <main className="section">
      <div className="container">
        <div className="auth-split">
          <AuthShowcase t={t} />

          <div className="auth-card">
            <h2 style={{ margin: '0 0 6px', fontSize: '1.65rem' }}>{t('login_title')}</h2>
            <p style={{ margin: '0 0 22px', color: 'var(--text-muted)' }}>{t('login_subtitle')}</p>

            {error && (
              <div className="alert alert-error">
                <AlertCircle size={18} /> <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} /> <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }} noValidate>
              <div className="field">
                <label>{t('field_email')}</label>
                <div className="input-wrap">
                  <span className="input-icon"><Mail size={16} /></span>
                  <input
                    className="input has-icon"
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div className="field">
                <label>{t('field_password')}</label>
                <div className="input-wrap">
                  <span className="input-icon"><Lock size={16} /></span>
                  <input
                    className="input has-icon has-toggle"
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="input-eye-btn"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? t('hide_password') : t('show_password')}
                    title={showPw ? t('hide_password') : t('show_password')}
                  >
                    {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? <span className="spinner" /> : <LogIn size={17} />}
                {t('nav_login')}
              </button>
            </form>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18, fontSize: '0.88rem', flexWrap: 'wrap', gap: 10 }}>
              <Link to="/forgot-password" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                {t('forgot_link')}
              </Link>
              <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                {t('no_account')} {t('nav_register')}
              </Link>
            </div>

            <div className="alert alert-info" style={{ marginTop: 22, marginBottom: 0, flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{t('demo_accounts')}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={loading}
                  onClick={() => {
                    setEmail('giorgi@looply.app');
                    setPassword('user1234');
                    submitLogin('giorgi@looply.app', 'user1234');
                  }}
                >
                  {t('demo_login_user')}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={loading}
                  onClick={() => {
                    setEmail('admin@looply.app');
                    setPassword('admin123');
                    submitLogin('admin@looply.app', 'admin123');
                  }}
                >
                  {t('demo_login_admin')}
                </button>
              </div>
              <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>
                {t('admin_demo')} · {t('user_demo')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function RegisterPage() {
  const { t } = useI18n();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    location: 'Tbilisi',
    avatar: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(form.password);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, avatar: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError(t('validation_required'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError(t('validation_email'));
      return;
    }
    if (form.password.length < 6) {
      setError(t('validation_password_short'));
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError(t('password_mismatch'));
      return;
    }

    setLoading(true);
    try {
      await register(form);
      setSuccess(t('register_success'));
      window.setTimeout(() => navigate('/profile'), 350);
    } catch (_err) {
      setError(t('auth_error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="section">
      <div className="container">
        <div className="auth-split">
          <AuthShowcase t={t} />

          <div className="auth-card">
            <h2 style={{ margin: '0 0 6px', fontSize: '1.65rem' }}>{t('register_title')}</h2>
            <p style={{ margin: '0 0 20px', color: 'var(--text-muted)' }}>{t('register_subtitle')}</p>

            {error && (
              <div className="alert alert-error">
                <AlertCircle size={18} /> <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} /> <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }} noValidate>
              <div className="field">
                <label>{t('field_name')}</label>
                <div className="input-wrap">
                  <span className="input-icon"><User size={16} /></span>
                  <input
                    className="input has-icon"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label>{t('field_email')}</label>
                <div className="input-wrap">
                  <span className="input-icon"><Mail size={16} /></span>
                  <input
                    className="input has-icon"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label>{t('field_password')}</label>
                <div className="input-wrap">
                  <span className="input-icon"><Lock size={16} /></span>
                  <input
                    className="input has-icon has-toggle"
                    type={showPw ? 'text' : 'password'}
                    minLength={6}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                  <button
                    type="button"
                    className="input-eye-btn"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? t('hide_password') : t('show_password')}
                  >
                    {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {form.password && (
                  <>
                    <div className="strength-bar">
                      <div className="strength-fill" style={{ width: `${strength.score}%`, backgroundColor: strength.color }} />
                    </div>
                    <span style={{ fontSize: '0.76rem', color: strength.color, fontWeight: 600 }}>
                      {t(strength.key)}
                    </span>
                  </>
                )}
              </div>

              <div className="field">
                <label>{t('field_confirm_password')}</label>
                <div className="input-wrap">
                  <span className="input-icon"><Lock size={16} /></span>
                  <input
                    className={`input has-icon has-toggle ${form.confirmPassword && form.confirmPassword !== form.password ? 'invalid' : ''}`}
                    type={showConfirmPw ? 'text' : 'password'}
                    minLength={6}
                    required
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    className="input-eye-btn"
                    onClick={() => setShowConfirmPw((v) => !v)}
                    aria-label={showConfirmPw ? t('hide_password') : t('show_password')}
                  >
                    {showConfirmPw ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="field">
                <label>{t('field_avatar')}</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {form.avatar && <img className="avatar-sm" style={{ width: 44, height: 44 }} src={form.avatar} alt="" />}
                  <label className="btn btn-outline btn-sm">
                    <ImagePlus size={15} /> {t('field_upload_photo')}
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} hidden />
                  </label>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? <span className="spinner" /> : <UserPlus size={17} />}
                {t('nav_register')}
              </button>
            </form>

            <div style={{ marginTop: 18, fontSize: '0.88rem', textAlign: 'center' }}>
              <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                {t('has_account')} {t('nav_login')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function ForgotPasswordPage() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t('validation_email'));
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (_err) {
      setError(t('auth_error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="section">
      <div className="container">
        <div className="auth-split">
          <AuthShowcase t={t} />

          <div className="auth-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="icon-pill" style={{ marginBottom: 16 }}>
              <KeyRound size={22} />
            </div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.65rem' }}>{t('forgot_title')}</h2>
            <p style={{ margin: '0 0 22px', color: 'var(--text-muted)' }}>{t('forgot_subtitle')}</p>

            {error && (
              <div className="alert alert-error">
                <AlertCircle size={18} /> <span>{error}</span>
              </div>
            )}
            {sent && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} /> <span>{t('reset_sent')}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }} noValidate>
              <div className="field">
                <label>{t('field_email')}</label>
                <div className="input-wrap">
                  <span className="input-icon"><Mail size={16} /></span>
                  <input
                    className="input has-icon"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? <span className="spinner" /> : <KeyRound size={17} />}
                {t('send_reset')}
              </button>
            </form>

            <div style={{ marginTop: 18, fontSize: '0.88rem', textAlign: 'center' }}>
              <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                {t('nav_login')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
