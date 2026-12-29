import { useState } from 'react';
import { Button, Icon, Spinner } from '../atoms';
import { FormField } from '../molecules';

export function LoginForm({ onSubmit, loading = false, serverError = null, demoHint = null }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-[#e9c8c8] bg-risk-critical-bg px-3 py-2.5 text-sm text-risk-critical"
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
        type="password"
        autoComplete="current-password"
        placeholder="Masukkan kata sandi"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={fieldErrors.password}
        required
      />

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? (
          <>
            <Spinner size="sm" className="border-white/40 border-t-white" />
            Memproses...
          </>
        ) : (
          'Masuk ke SENTRA LAB'
        )}
      </Button>

      {demoHint && (
        <div className="rounded-md border border-line bg-surface-muted px-3 py-2.5 text-xs text-ink-secondary">
          <p className="font-medium text-ink">Mode data mock laboratorium aktif</p>
          <p className="mt-1">
            Contoh akun dummy:{' '}
            <code className="font-mono text-ink">{demoHint.email}</code> /{' '}
            <code className="font-mono text-ink">{demoHint.password}</code>
          </p>
          <p className="mt-0.5 text-ink-muted">
            Akun lain: <code className="font-mono">pic@sentra.lab.test</code>,{' '}
            <code className="font-mono">viewer@sentra.lab.test</code>.
          </p>
        </div>
      )}
    </form>
  );
}
