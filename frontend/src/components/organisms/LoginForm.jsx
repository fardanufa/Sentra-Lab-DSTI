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
    'h-11 w-full rounded-xl border bg-[#0d1f2e] text-sm text-white placeholder:text-slate-400/80 transition-colors focus:outline-none focus:ring-2';

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-risk-critical/40 bg-risk-critical/15 px-3.5 py-2.5 text-xs font-medium text-red-200"
        >
          <Icon name="AlertCircle" size={16} className="mt-0.5 shrink-0 text-red-300" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <div className="relative">
          <Icon
            name="Mail"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
          />
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            aria-label="Email"
            aria-invalid={Boolean(fieldErrors.email)}
            placeholder="admin@sentra.lab.test"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${inputBaseClass} pr-4 pl-10 ${
              fieldErrors.email
                ? 'border-risk-critical/70 focus:border-risk-critical focus:ring-risk-critical/25'
                : 'border-white/12 focus:border-teal-500 focus:ring-teal-500/25'
            }`}
          />
        </div>
        {fieldErrors.email && (
          <p role="alert" className="text-xs text-red-300">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="relative">
          <Icon
            name="Lock"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
          />
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            aria-label="Kata sandi"
            aria-invalid={Boolean(fieldErrors.password)}
            placeholder="Kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${inputBaseClass} pr-10 pl-10 ${
              fieldErrors.password
                ? 'border-risk-critical/70 focus:border-risk-critical focus:ring-risk-critical/25'
                : 'border-white/12 focus:border-teal-500 focus:ring-teal-500/25'
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-white"
          >
            <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={15} />
          </button>
        </div>
        {fieldErrors.password && (
          <p role="alert" className="text-xs text-red-300">
            {fieldErrors.password}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        className="h-11 w-full rounded-xl bg-gradient-to-r from-teal-700 to-teal-500 text-sm font-semibold text-white hover:from-teal-600 hover:to-teal-500"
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
        <div className="space-y-3 pt-2">
          <div className="relative flex items-center">
            <div className="flex-1 border-t border-white/12" />
            <span className="px-3 text-[11.5px] text-slate-400">
              atau isi akun demo ({demoHint.password})
            </span>
            <div className="flex-1 border-t border-white/12" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {demoUsers.map((account) => {
              const isSelected = email.trim().toLowerCase() === account.email;
              return (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => handleQuickFill(account)}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 ${
                    isSelected
                      ? 'border-teal-500/60 bg-teal-600/20 text-[#c4b5fd]'
                      : 'border-white/12 bg-[#0d1f2e] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <Icon
                    name={account.role === 'admin' ? 'Shield' : 'Users'}
                    size={13}
                    className={isSelected ? 'text-[#a78bfa]' : 'text-slate-400'}
                  />
                  <span className="truncate">{ROLE_LABELS[account.role] || account.role}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="pt-1 text-center text-[11.5px] text-slate-400">
        SENTRA LAB &middot; Lingkungan Uji Terisolasi
      </p>
    </form>
  );
}
