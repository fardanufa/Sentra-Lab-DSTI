import { useState } from 'react';
import { ROLE_LABELS } from '../../utils/constants';
import { Button, Icon, Spinner } from '../atoms';
import { FormField } from '../molecules';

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

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {demoHint && demoUsers.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-2">
            {demoUsers.map((account) => {
              const isSelected = email.trim().toLowerCase() === account.email;
              return (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => handleQuickFill(account)}
                  className={`flex items-center justify-center gap-1.5 rounded-[9px] border px-2.5 py-2 text-[12px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 ${
                    isSelected
                      ? 'border-risk-low-border bg-risk-low-bg text-risk-low-ink'
                      : 'border-line bg-surface-card text-ink-secondary hover:border-line-strong hover:bg-surface-elevated hover:text-ink'
                  }`}
                >
                  <Icon
                    name={account.role === 'admin' ? 'Shield' : 'Users'}
                    size={13}
                    strokeWidth={1.75}
                    className={isSelected ? 'text-risk-low' : 'text-ink-muted'}
                  />
                  <span className="truncate">{ROLE_LABELS[account.role] || account.role}</span>
                </button>
              );
            })}
          </div>

          <div className="relative flex items-center py-0.5">
            <div className="flex-1 border-t border-line-subtle" />
            <span className="px-3 text-[11.5px] text-ink-muted">atau masuk dengan email</span>
            <div className="flex-1 border-t border-line-subtle" />
          </div>
        </>
      )}

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[10px] border border-risk-critical-border bg-risk-critical-bg px-3.5 py-2.5 text-xs text-risk-critical-ink"
        >
          <Icon name="AlertCircle" size={16} className="mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <FormField
        id="login-email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="admin@sentra.lab.test"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldErrors.email}
        required
      />

      <FormField
        id="login-password"
        label="Kata sandi"
        type={showPassword ? 'text' : 'password'}
        autoComplete="current-password"
        placeholder="Masukkan kata sandi"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={fieldErrors.password}
        required
      />

      <div className="flex items-center justify-between gap-2 text-[12px]">
        <label className="inline-flex cursor-pointer items-center gap-2 text-ink-secondary select-none">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
            className="h-3.5 w-3.5 rounded-[3px] border-line-strong text-teal-600 focus:ring-teal-500/40"
          />
          <span>Tampilkan kata sandi</span>
        </label>

        {demoHint ? (
          <span className="font-mono text-[11px] text-ink-muted">
            Sandi: <span className="text-ink-secondary">{demoHint.password}</span>
          </span>
        ) : (
          <span className="text-[11.5px] text-ink-muted">Akses berbasis peran</span>
        )}
      </div>

      <Button type="submit" variant="primary" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Spinner size="sm" className="border-white/40 border-t-white" />
            Memproses...
          </>
        ) : (
          'Masuk ke SENTRA LAB'
        )}
      </Button>

      <p className="pt-1 text-center text-[12px] text-ink-muted">
        Akun dikelola internal oleh{' '}
        <span className="font-medium text-teal-700">Administrator CSIRT</span>
      </p>
    </form>
  );
}
