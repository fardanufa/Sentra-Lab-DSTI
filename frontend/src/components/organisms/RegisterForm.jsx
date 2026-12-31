import { useEffect, useState } from 'react';
import { MOCK_UNITS } from '../../services/mockModuleData';
import { listUnits } from '../../services/moduleServices';
import { generateCaptchaChallenge } from '../../utils/captcha';
import { Button, Icon, Spinner } from '../atoms';
import { CaptchaField } from '../molecules';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterForm({ onSubmit, loading = false, serverError = null }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [units, setUnits] = useState(MOCK_UNITS);
  const [unitId, setUnitId] = useState(String(MOCK_UNITS[0]?.id ?? 1));

  useEffect(() => {
    let active = true;
    listUnits()
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setUnits(res.data);
          setUnitId((prev) =>
            res.data.some((u) => String(u.id) === String(prev)) ? prev : String(res.data[0].id)
          );
        }
      })
      .catch(() => {
        // Keep fallback options if unit metadata is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState(() => generateCaptchaChallenge());
  const [captchaInput, setCaptchaInput] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  function clearError(key) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function refreshCaptcha() {
    setCaptcha(generateCaptchaChallenge());
    setCaptchaInput('');
    clearError('captcha');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedCaptcha = captchaInput.trim().toUpperCase();
    const nextErrors = {};

    if (trimmedName.length < 2) {
      nextErrors.name = 'Username minimal 2 karakter.';
    }
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Masukkan alamat email yang valid.';
    }
    if (!password || password.length < 8) {
      nextErrors.password = 'Kata sandi minimal 8 karakter.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
    }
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

    setFieldErrors({});
    onSubmit({
      name: trimmedName,
      email: trimmedEmail,
      password,
      unit_id: Number(unitId),
    });
  }

  const inputBaseClass =
    'h-11 w-full rounded-xl border bg-surface-elevated text-sm text-ink placeholder:text-ink-muted transition-colors focus:bg-surface-card focus:outline-none focus:ring-2 dark:bg-surface-input-dark dark:text-white dark:placeholder:text-ink-placeholder-dark dark:focus:bg-surface-input-focus-dark';

  const okBorder =
    'border-line-strong focus:border-brand-600 focus:ring-brand-500/20 dark:border-white/12 dark:focus:border-brand-500';
  const errBorder =
    'border-risk-critical focus:border-risk-critical focus:ring-risk-critical/25';

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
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
        <label htmlFor="register-name" className="block text-[12.5px] font-semibold text-ink-secondary">
          Username
        </label>
        <div className="relative">
          <Icon
            name="User"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="register-name"
            type="text"
            autoComplete="username"
            aria-invalid={Boolean(fieldErrors.name)}
            placeholder="Your Name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError('name');
            }}
            className={`${inputBaseClass} pr-4 pl-10 ${fieldErrors.name ? errBorder : okBorder}`}
          />
        </div>
        {fieldErrors.name && (
          <p role="alert" className="text-xs font-medium text-risk-critical-ink">
            {fieldErrors.name}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="register-email" className="block text-[12.5px] font-semibold text-ink-secondary">
          Email laboratorium
        </label>
        <div className="relative">
          <Icon
            name="Globe"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(fieldErrors.email)}
            placeholder="Your Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError('email');
            }}
            className={`${inputBaseClass} pr-4 pl-10 ${fieldErrors.email ? errBorder : okBorder}`}
          />
        </div>
        {fieldErrors.email && (
          <p role="alert" className="text-xs font-medium text-risk-critical-ink">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="register-unit" className="block text-[12.5px] font-semibold text-ink-secondary">
          Unit kerja
        </label>
        <select
          id="register-unit"
          value={unitId}
          onChange={(e) => setUnitId(e.target.value)}
          className={`${inputBaseClass} px-3.5 ${okBorder}`}
        >
          {units.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="register-password" className="block text-[12.5px] font-semibold text-ink-secondary">
            Kata sandi
          </label>
          <div className="relative">
            <Icon
              name="Lock"
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
            />
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              aria-invalid={Boolean(fieldErrors.password)}
              placeholder="Min. 8 karakter"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError('password');
              }}
              className={`${inputBaseClass} pr-10 pl-9 ${fieldErrors.password ? errBorder : okBorder}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              aria-pressed={showPassword}
              className="touch-target inline-flex h-9 w-9 items-center justify-center absolute top-1/2 right-1 -translate-y-1/2 rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Icon name={showPassword ? 'Eye' : 'EyeOff'} size={15} />
            </button>
          </div>
          {fieldErrors.password && (
            <p role="alert" className="text-xs font-medium text-risk-critical-ink">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="register-confirm" className="block text-[12.5px] font-semibold text-ink-secondary">
            Konfirmasi sandi
          </label>
          <div className="relative">
            <Icon
              name="ShieldCheck"
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
            />
            <input
              id="register-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              placeholder="Ulangi sandi"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearError('confirmPassword');
              }}
              className={`${inputBaseClass} pr-3 pl-9 ${fieldErrors.confirmPassword ? errBorder : okBorder}`}
            />
          </div>
          {fieldErrors.confirmPassword && (
            <p role="alert" className="text-xs font-medium text-risk-critical-ink">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>
      </div>

      <p className="rounded-xl border border-line-subtle bg-surface-elevated px-3 py-2 text-[11.5px] leading-relaxed text-ink-muted dark:border-white/10 dark:bg-surface-input-dark">
        Akun baru terdaftar dengan peran <strong className="font-semibold text-ink-secondary dark:text-white/90">Viewer</strong> (akses lihat). Untuk peningkatan peran menjadi PIC Unit atau Admin, hubungi administrator.
      </p>

      <CaptchaField
        id="register-captcha"
        captcha={captcha}
        value={captchaInput}
        onChange={(val) => {
          setCaptchaInput(val);
          clearError('captcha');
        }}
        onRefresh={refreshCaptcha}
        error={fieldErrors.captcha}
        inputClassName={inputBaseClass}
      />

      <Button
        type="submit"
        variant="primary"
        className="mt-1 h-11 w-full rounded-xl bg-brand-600 text-sm font-semibold text-white shadow-[0_8px_22px_-8px_rgba(91,75,213,0.6)] hover:bg-brand-700"
        disabled={loading}
      >
        {loading ? (
          <>
            <Spinner size="sm" className="border-white/40 border-t-white" />
            Mendaftarkan...
          </>
        ) : (
          'Daftar akun'
        )}
      </Button>
    </form>
  );
}
