import { useState } from 'react';
import { ROLE_LABELS } from '../../utils/constants';
import { Button, Icon, Spinner } from '../atoms';

export function LoginForm({ onSubmit, loading = false, serverError = null, demoHint = null }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!email.trim()) nextErrors.email = 'Email wajib diisi.';
    if (!password) nextErrors.password = 'Kata sandi wajib diisi.';

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    onSubmit({ email: email.trim(), password });
  }

  function handleQuickFill(user) {
    setEmail(user.email);
    setPassword(demoHint.password);
    setFieldErrors({});
  }

  const demoUsers = demoHint?.users || [];

  const inputBaseClass =
    'h-11 w-full rounded-xl border bg-surface-elevated text-sm text-ink placeholder:text-ink-muted transition-colors focus:bg-surface-card focus:outline-none focus:ring-2 dark:bg-surface-input-dark dark:text-white dark:placeholder:text-ink-placeholder-dark dark:focus:bg-surface-input-focus-dark';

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
          Email
        </label>
        <div className="relative">
          <Icon
            name="Mail"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(fieldErrors.email)}
            placeholder="admin@sentra.lab.test"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${inputBaseClass} pr-4 pl-10 ${
              fieldErrors.email
                ? 'border-risk-critical focus:border-risk-critical focus:ring-risk-critical/25'
                : 'border-line-strong focus:border-brand-600 focus:ring-brand-500/20 dark:border-white/12 dark:focus:border-brand-500'
            }`}
          />
        </div>
        {fieldErrors.email && (
          <p role="alert" className="text-xs font-medium text-risk-critical-ink">
            {fieldErrors.email}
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
            className="touch-target inline-flex h-9 w-9 items-center justify-center absolute top-1/2 right-1 -translate-y-1/2 rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={16} />
          </button>
        </div>
        {fieldErrors.password && (
          <p role="alert" className="text-xs font-medium text-risk-critical-ink">
            {fieldErrors.password}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        className="mt-1 h-11 w-full rounded-xl bg-brand-600 text-sm font-semibold text-white shadow-[0_8px_22px_-8px_rgba(91,75,213,0.6)] hover:bg-brand-700"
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

      {demoHint && demoUsers.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <div className="relative flex items-center">
            <div className="flex-1 border-t border-line-subtle dark:border-white/10" />
            <span className="px-3 text-[11px] font-medium text-ink-muted">
              Akun demo ({demoHint.password})
            </span>
            <div className="flex-1 border-t border-line-subtle dark:border-white/10" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {demoUsers.map((account) => {
              const isSelected = email.trim().toLowerCase() === account.email;
              return (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => handleQuickFill(account)}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 ${
                    isSelected
                      ? 'border-brand-500/50 bg-brand-50 text-brand-700 dark:border-brand-400/60 dark:bg-brand-600/20 dark:text-brand-300'
                      : 'border-line bg-surface-elevated text-ink-secondary hover:border-line-strong hover:text-ink dark:border-white/10 dark:bg-surface-input-dark dark:text-ink-secondary dark:hover:border-line-input-hover-dark dark:hover:text-white'
                  }`}
                >
                  <Icon
                    name={account.role === 'admin' ? 'Shield' : 'Users'}
                    size={13}
                    className={
                      isSelected
                        ? 'text-brand-600 dark:text-brand-400'
                        : 'text-ink-muted'
                    }
                  />
                  <span className="truncate">{ROLE_LABELS[account.role] || account.role}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </form>
  );
}
