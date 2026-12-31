import { useState } from 'react';
import { Button, Icon, Spinner } from '../atoms';

const REMEMBER_LOGIN_KEY = 'sentra_lab_remembered_login';
const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CAPTCHA_LENGTH = 5;

function generateCaptchaChallenge() {
  const chars = [];
  for (let i = 0; i < CAPTCHA_LENGTH; i += 1) {
    const idx = Math.floor(Math.random() * CAPTCHA_CHARS.length);
    chars.push({
      char: CAPTCHA_CHARS[idx],
      rotate: Math.round((Math.random() - 0.5) * 28),
      yOffset: Math.round((Math.random() - 0.5) * 8),
    });
  }
  const lines = [0, 1, 2].map(() => ({
    x1: Math.round(Math.random() * 24),
    y1: Math.round(8 + Math.random() * 28),
    x2: Math.round(116 + Math.random() * 24),
    y2: Math.round(8 + Math.random() * 28),
    cx: Math.round(50 + Math.random() * 40),
    cy: Math.round(6 + Math.random() * 32),
  }));
  return {
    code: chars.map((c) => c.char).join(''),
    chars,
    lines,
  };
}

function getRememberedLogin() {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem(REMEMBER_LOGIN_KEY) || '';
  } catch {
    return '';
  }
}

export function LoginForm({ onSubmit, loading = false, serverError = null }) {
  const initialRemembered = getRememberedLogin();
  const [identifier, setIdentifier] = useState(initialRemembered);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(Boolean(initialRemembered));
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState(() => generateCaptchaChallenge());
  const [captchaInput, setCaptchaInput] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // Forgot password inline panel state
  const [forgotMode, setForgotMode] = useState(false);
  const [resetTarget, setResetTarget] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  function refreshCaptcha() {
    setCaptcha(generateCaptchaChallenge());
    setCaptchaInput('');
    setFieldErrors((prev) => {
      if (!prev.captcha) return prev;
      const next = { ...prev };
      delete next.captcha;
      return next;
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedIdentifier = identifier.trim();
    const trimmedCaptcha = captchaInput.trim().toUpperCase();
    const nextErrors = {};
    if (!trimmedIdentifier) nextErrors.identifier = 'Email or Username wajib diisi.';
    if (!password) nextErrors.password = 'Kata sandi wajib diisi.';
    if (!trimmedCaptcha) {
      nextErrors.captcha = 'Kode verifikasi wajib diisi.';
    } else if (trimmedCaptcha !== captcha.code) {
      nextErrors.captcha = 'Kode verifikasi tidak cocok. Silakan coba kode baru.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      if (trimmedCaptcha && trimmedCaptcha !== captcha.code) {
        setCaptcha(generateCaptchaChallenge());
        setCaptchaInput('');
      }
      return;
    }

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_LOGIN_KEY, trimmedIdentifier);
      } else {
        localStorage.removeItem(REMEMBER_LOGIN_KEY);
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    setFieldErrors({});
    onSubmit({ email: trimmedIdentifier, password });
  }

  function handleOpenForgot() {
    setResetTarget(identifier.trim());
    setResetError('');
    setResetSent(false);
    setForgotMode(true);
  }

  function handleForgotSubmit(event) {
    event.preventDefault();
    const target = resetTarget.trim();
    if (!target) {
      setResetError('Email or Username wajib diisi.');
      return;
    }
    setResetError('');
    setResetSent(true);
  }

  const inputBaseClass =
    'h-11 w-full rounded-xl border bg-surface-elevated text-sm text-ink placeholder:text-ink-muted transition-colors focus:bg-surface-card focus:outline-none focus:ring-2 dark:bg-surface-input-dark dark:text-white dark:placeholder:text-ink-placeholder-dark dark:focus:bg-surface-input-focus-dark';

  if (forgotMode) {
    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-[15px] font-bold text-ink dark:text-white">Forgot password?</h2>
          <p className="text-xs leading-relaxed text-ink-muted">
            Masukkan Email or Username Anda untuk mendapatkan instruksi reset kata sandi pada lingkungan lab terisolasi.
          </p>
        </div>

        {resetSent ? (
          <div className="space-y-3 rounded-xl border border-risk-low-border bg-risk-low-bg px-3.5 py-3 text-xs leading-relaxed text-risk-low-ink">
            <div className="flex items-start gap-2.5">
              <Icon name="CheckCircle2" size={16} className="mt-0.5 shrink-0" />
              <p>
                Permintaan reset untuk <strong className="font-semibold">{resetTarget.trim()}</strong> telah dicatat. Karena ini lingkungan lab terisolasi tanpa server email, silakan hubungi administrator <strong>SENTRA LAB</strong> untuk mereset kata sandi akun Anda.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-3.5" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="reset-identifier" className="block text-[12.5px] font-semibold text-ink-secondary">
                Email or Username
              </label>
              <div className="relative">
                <Icon
                  name="User"
                  size={16}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
                />
                <input
                  id="reset-identifier"
                  type="text"
                  autoComplete="username"
                  aria-invalid={Boolean(resetError)}
                  placeholder="admin@sentra.lab.test atau admin"
                  value={resetTarget}
                  onChange={(e) => {
                    setResetTarget(e.target.value);
                    if (resetError) setResetError('');
                  }}
                  className={`${inputBaseClass} pr-4 pl-10 ${
                    resetError
                      ? 'border-risk-critical focus:border-risk-critical focus:ring-risk-critical/25'
                      : 'border-line-strong focus:border-brand-600 focus:ring-brand-500/20 dark:border-white/12 dark:focus:border-brand-500'
                  }`}
                />
              </div>
              {resetError && (
                <p role="alert" className="text-xs font-medium text-risk-critical-ink">
                  {resetError}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              className="h-11 w-full rounded-xl bg-brand-600 text-sm font-semibold text-white shadow-[0_8px_22px_-8px_rgba(91,75,213,0.6)] hover:bg-brand-700"
            >
              Kirim permintaan reset
            </Button>
          </form>
        )}

        <button
          type="button"
          onClick={() => setForgotMode(false)}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-elevated text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:border-white/10 dark:bg-surface-input-dark dark:hover:border-line-input-hover-dark dark:hover:text-white"
        >
          <Icon name="ChevronLeft" size={14} />
          <span>Kembali ke login</span>
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-risk-critical-border bg-risk-critical-bg px-3.5 py-2.5 text-xs font-medium text-risk-critical-ink"
        >
          <Icon name="AlertCircle" size={16} className="mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="login-email" className="block text-[12.5px] font-semibold text-ink-secondary">
          Email or Username
        </label>
        <div className="relative">
          <Icon
            name="User"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="login-email"
            type="text"
            autoComplete="username"
            aria-invalid={Boolean(fieldErrors.identifier)}
            placeholder="admin@sentra.lab.test atau admin"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className={`${inputBaseClass} pr-4 pl-10 ${
              fieldErrors.identifier
                ? 'border-risk-critical focus:border-risk-critical focus:ring-risk-critical/25'
                : 'border-line-strong focus:border-brand-600 focus:ring-brand-500/20 dark:border-white/12 dark:focus:border-brand-500'
            }`}
          />
        </div>
        {fieldErrors.identifier && (
          <p role="alert" className="text-xs font-medium text-risk-critical-ink">
            {fieldErrors.identifier}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="login-password" className="block text-[12.5px] font-semibold text-ink-secondary">
          Kata sandi
        </label>
        <div className="relative">
          <Icon
            name="Lock"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            aria-invalid={Boolean(fieldErrors.password)}
            placeholder="Masukkan kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${inputBaseClass} pr-11 pl-10 ${
              fieldErrors.password
                ? 'border-risk-critical focus:border-risk-critical focus:ring-risk-critical/25'
                : 'border-line-strong focus:border-brand-600 focus:ring-brand-500/20 dark:border-white/12 dark:focus:border-brand-500'
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            aria-pressed={showPassword}
            className="touch-target inline-flex h-9 w-9 items-center justify-center absolute top-1/2 right-1 -translate-y-1/2 rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Icon name={showPassword ? 'Eye' : 'EyeOff'} size={16} />
          </button>
        </div>
        {fieldErrors.password && (
          <p role="alert" className="text-xs font-medium text-risk-critical-ink">
            {fieldErrors.password}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <label
            htmlFor="login-remember"
            className="inline-flex cursor-pointer select-none items-center gap-2 text-[12.5px] font-medium text-ink-secondary hover:text-ink dark:hover:text-white"
          >
            <input
              id="login-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => {
                const checked = e.target.checked;
                setRememberMe(checked);
                if (!checked) {
                  try {
                    localStorage.removeItem(REMEMBER_LOGIN_KEY);
                  } catch {
                    // Ignore storage errors
                  }
                }
              }}
              className="h-4 w-4 rounded border-line-strong accent-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={handleOpenForgot}
            className="text-[12.5px] font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:rounded dark:text-brand-400 dark:hover:text-brand-300"
          >
            Forgot password?
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="login-captcha" className="block text-[12.5px] font-semibold text-ink-secondary">
          Verifikasi keamanan
        </label>
        <div className="flex items-stretch gap-2">
          <div className="flex h-11 min-w-[144px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line-strong bg-surface-muted px-1 select-none dark:border-white/12 dark:bg-surface-input-dark">
            <svg
              viewBox="0 0 140 44"
              className="h-10 w-[136px]"
              role="img"
              aria-label="Kode verifikasi keamanan"
            >
              {captcha.lines.map((line, idx) => (
                <path
                  key={idx}
                  d={`M ${line.x1} ${line.y1} Q ${line.cx} ${line.cy} ${line.x2} ${line.y2}`}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.22"
                  strokeWidth="1.4"
                  className="text-brand-600 dark:text-brand-400"
                />
              ))}
              {captcha.chars.map((item, idx) => {
                const x = 18 + idx * 26;
                const y = 27 + item.yOffset;
                return (
                  <text
                    key={`${item.char}-${idx}`}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    transform={`rotate(${item.rotate} ${x} ${y})`}
                    fill="currentColor"
                    fontSize="20"
                    fontWeight="700"
                    fontFamily="var(--font-mono)"
                    className="text-brand-700 dark:text-brand-300"
                  >
                    {item.char}
                  </text>
                );
              })}
            </svg>
          </div>

          <input
            id="login-captcha"
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={CAPTCHA_LENGTH}
            aria-invalid={Boolean(fieldErrors.captcha)}
            placeholder="Kode"
            value={captchaInput}
            onChange={(e) => {
              setCaptchaInput(e.target.value.toUpperCase());
              if (fieldErrors.captcha) {
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.captcha;
                  return next;
                });
              }
            }}
            className={`${inputBaseClass} min-w-0 flex-1 px-3 text-center font-mono text-[14px] font-semibold uppercase tracking-[0.18em] ${
              fieldErrors.captcha
                ? 'border-risk-critical focus:border-risk-critical focus:ring-risk-critical/25'
                : 'border-line-strong focus:border-brand-600 focus:ring-brand-500/20 dark:border-white/12 dark:focus:border-brand-500'
            }`}
          />

          <button
            type="button"
            onClick={refreshCaptcha}
            aria-label="Muat ulang kode verifikasi"
            title="Ganti kode verifikasi"
            className="touch-target inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-surface-elevated text-ink-secondary transition-colors hover:border-brand-500/50 hover:bg-surface-card hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:border-white/12 dark:bg-surface-input-dark dark:hover:text-brand-300"
          >
            <Icon name="RefreshCw" size={16} />
          </button>
        </div>
        {fieldErrors.captcha && (
          <p role="alert" className="text-xs font-medium text-risk-critical-ink">
            {fieldErrors.captcha}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        className="mt-2 h-11 w-full rounded-xl bg-brand-600 text-sm font-semibold text-white shadow-[0_8px_22px_-8px_rgba(91,75,213,0.6)] hover:bg-brand-700"
        disabled={loading}
      >
        {loading ? (
          <>
            <Spinner size="sm" className="border-white/40 border-t-white" />
            Memproses...
          </>
        ) : (
          'Masuk'
        )}
      </Button>
    </form>
  );
}
