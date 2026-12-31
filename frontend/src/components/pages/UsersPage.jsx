import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import {
  createUser,
  listUnits,
  listUsers,
  updateUser,
} from '../../services/moduleServices';
import { ROLE_LABELS, ROLES } from '../../utils/constants';
import { Button, Card, CardContent, Icon, Spinner } from '../atoms';
import { FormField, PageHeader, SearchBar } from '../molecules';

const ROLE_PILL_CLASSES = {
  [ROLES.ADMIN]:
    'border border-brand-500/25 bg-brand-50 text-brand-700 dark:border-brand-500/35 dark:bg-brand-600/20 dark:text-brand-300',
  [ROLES.PIC]:
    'border border-line bg-surface-elevated text-ink-secondary dark:border-white/10 dark:text-slate-300',
  [ROLES.VIEWER]:
    'border border-line bg-surface-elevated text-ink-muted dark:border-white/10 dark:text-slate-400',
};

const EMPTY_FORM = { name: '', email: '', password: '', role: ROLES.VIEWER, unit_id: '1' };

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [units, setUnits] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [usersRes, unitsRes] = await Promise.all([
        listUsers({
          page: 1,
          limit: 100,
          role: roleFilter || undefined,
          search: debouncedSearch || undefined,
        }),
        listUnits(),
      ]);
      const loadedUnits = unitsRes.data || [];
      setUsers(usersRes.data || []);
      setUnits(loadedUnits);
      if (loadedUnits.length > 0) {
        setForm((prev) =>
          loadedUnits.some((u) => String(u.id) === String(prev.unit_id))
            ? prev
            : { ...prev, unit_id: String(loadedUnits[0].id) }
        );
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar pengguna.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, debouncedSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeCount = useMemo(() => users.filter((u) => u.is_active).length, [users]);
  const inactiveCount = users.length - activeCount;

  async function toggleActive(item) {
    setActionError('');
    setFeedback('');
    try {
      const res = await updateUser(item.id, { is_active: !item.is_active });
      const updated = res.data || { ...item, is_active: !item.is_active };
      setUsers((prev) =>
        prev.map((u) => (u.id === item.id ? { ...u, ...updated } : u))
      );
      setFeedback(
        `Akun ${item.name} ${updated.is_active ? 'diaktifkan kembali' : 'dinonaktifkan'}.`
      );
    } catch (err) {
      setActionError(err.message || 'Gagal memperbarui status akun.');
    }
  }

  async function handleRoleChange(item, nextRole) {
    if (nextRole === item.role) return;
    setActionError('');
    setFeedback('');
    try {
      const res = await updateUser(item.id, { role: nextRole });
      const updated = res.data || { ...item, role: nextRole };
      setUsers((prev) =>
        prev.map((u) => (u.id === item.id ? { ...u, ...updated } : u))
      );
      setFeedback(`Peran ${item.name} diperbarui menjadi ${ROLE_LABELS[nextRole] || nextRole}.`);
    } catch (err) {
      setActionError(err.message || 'Gagal memperbarui peran pengguna.');
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password) return;
    setActionError('');
    setFeedback('');
    setSubmitting(true);
    try {
      const res = await createUser({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
        unit_id: Number(form.unit_id),
      });
      const created = res.data;
      if (created) {
        setUsers((prev) => [created, ...prev]);
      }
      setForm((prev) => ({
        ...EMPTY_FORM,
        unit_id: units[0] ? String(units[0].id) : prev.unit_id,
      }));
      setShowForm(false);
      setFeedback(`Akun ${created?.name || form.name.trim()} berhasil ditambahkan.`);
    } catch (err) {
      setActionError(err.message || 'Gagal menambahkan akun baru.');
    } finally {
      setSubmitting(false);
    }
  }

  const selectClass =
    'h-10 rounded-lg border border-line bg-surface-card pl-3 pr-8 text-[13px] font-medium text-ink transition-colors hover:border-line-strong focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20';

  const summaryCards = [
    {
      label: 'Total Akun',
      value: users.length,
      caption: 'Semua pengguna sesuai filter',
      icon: 'Users',
      valueClass: 'text-brand-600 dark:text-brand-400',
    },
    {
      label: 'Akun Aktif',
      value: activeCount,
      caption: 'Pengguna dengan akses normal',
      icon: 'CheckCircle2',
      valueClass: 'text-brand-600 dark:text-brand-400',
    },
    {
      label: 'Akun Nonaktif',
      value: inactiveCount,
      caption: 'Akses sementara dibatasi',
      icon: 'Clock',
      valueClass: 'text-ink-secondary dark:text-slate-300',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Pengguna"
        description="Kelola akun laboratorium, pembagian unit, dan peran akses sistem."
        actions={
          <Button size="md" onClick={() => setShowForm((v) => !v)}>
            <Icon name={showForm ? 'X' : 'Plus'} size={15} />
            <span>{showForm ? 'Tutup form' : 'Tambah pengguna'}</span>
          </Button>
        }
      />

      {feedback && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-risk-low-border bg-risk-low-bg px-4 py-3 text-[13px] font-medium text-risk-low-ink">
          <div className="flex items-center gap-2">
            <Icon name="CheckCircle2" size={16} />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback('')}
            aria-label="Tutup pemberitahuan"
            className="touch-target inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-risk-low-ink transition-colors hover:bg-risk-low-border/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
          >
            <Icon name="X" size={16} />
          </button>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-risk-critical-border bg-risk-critical-bg px-4 py-3 text-[13px] font-medium text-risk-critical-ink"
        >
          <div className="flex items-center gap-2">
            <Icon name="AlertCircle" size={16} />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label="Tutup pesan galat"
            className="touch-target inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-risk-critical-ink transition-colors hover:bg-risk-critical-border/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-risk-critical/40"
          >
            <Icon name="X" size={16} />
          </button>
        </div>
      )}

      {showForm && (
        <Card className="animate-enter">
          <CardContent className="pt-5">
            <h2 className="text-[15px] font-bold text-ink">Tambah akun baru</h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Akun baru disimpan ke database dan dicatat pada jejak audit.
            </p>
            <form
              onSubmit={handleCreate}
              className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6"
            >
              <FormField
                id="user-name"
                label="Nama lengkap"
                placeholder="Nama pengguna"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
              <FormField
                id="user-email"
                label="Email laboratorium"
                type="email"
                placeholder="nama@sentra.lab.test"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
              />
              <FormField
                id="user-password"
                label="Kata sandi awal"
                type="password"
                placeholder="Min. 8 karakter"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
              />
              <div className="space-y-1.5">
                <label htmlFor="user-unit" className="block text-[13px] font-medium leading-none text-ink">
                  Unit kerja
                </label>
                <select
                  id="user-unit"
                  value={form.unit_id}
                  onChange={(e) => setForm((f) => ({ ...f, unit_id: e.target.value }))}
                  className={`${selectClass} w-full`}
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="user-role" className="block text-[13px] font-medium leading-none text-ink">
                  Peran akses
                </label>
                <select
                  id="user-role"
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  className={`${selectClass} w-full`}
                >
                  <option value={ROLES.VIEWER}>Viewer</option>
                  <option value={ROLES.PIC}>PIC Unit</option>
                  <option value={ROLES.ADMIN}>Admin</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : 'Simpan akun'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {summaryCards.map((item) => (
          <Card key={item.label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted">
                  {item.label}
                </p>
                <Icon name={item.icon} size={17} strokeWidth={1.75} className="text-ink-muted" />
              </div>
              <p className={`tabular-nums mt-4 text-[30px] font-bold leading-none ${item.valueClass}`}>
                {item.value}
              </p>
              <p className="mt-2 text-[12px] text-ink-muted">{item.caption}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15.5px] font-bold text-ink">Ringkasan Akun</h2>
          </div>
          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
            <SearchBar
              id="users-search"
              value={search}
              onChange={setSearch}
              placeholder="Cari nama, email, atau unit"
              className="w-full sm:w-64"
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter peran pengguna"
              className={`${selectClass} w-full sm:w-auto`}
            >
              <option value="">Semua peran</option>
              <option value={ROLES.ADMIN}>Admin</option>
              <option value={ROLES.PIC}>PIC Unit</option>
              <option value={ROLES.VIEWER}>Viewer</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink-secondary">
            <Spinner />
            <span>Memuat daftar pengguna...</span>
          </div>
        ) : error ? (
          <p className="px-6 py-12 text-center text-sm font-medium text-risk-critical-ink">{error}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-line-subtle bg-surface-elevated/60 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <th className="px-6 py-3">Nama</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Peran</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="w-28 px-6 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {users.map((item) => {
                  const isSelf = Number(currentUser?.id) === Number(item.id);
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-surface-elevated/70">
                      <td className="px-6 py-3.5 text-[13.5px] font-semibold text-ink">
                        {item.name}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-ink-secondary">
                        {item.email}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-ink-secondary">
                        {item.unit_name || item.unit_code || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        {isSelf ? (
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold leading-tight ${ROLE_PILL_CLASSES[item.role] || ROLE_PILL_CLASSES[ROLES.VIEWER]}`}
                          >
                            {ROLE_LABELS[item.role] || item.role}
                          </span>
                        ) : (
                          <select
                            value={item.role}
                            onChange={(e) => handleRoleChange(item, e.target.value)}
                            aria-label={`Ubah peran ${item.name}`}
                            className="h-8 rounded-lg border border-line bg-surface-card px-2 text-[12px] font-semibold text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                          >
                            <option value={ROLES.VIEWER}>Viewer</option>
                            <option value={ROLES.PIC}>PIC Unit</option>
                            <option value={ROLES.ADMIN}>Admin</option>
                          </select>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[13px] font-medium ${
                            item.is_active
                              ? 'text-brand-700 dark:text-brand-300'
                              : 'text-ink-muted'
                          }`}
                        >
                          <Icon
                            name={item.is_active ? 'CheckCircle2' : 'XCircle'}
                            size={15}
                            strokeWidth={1.85}
                          />
                          <span>{item.is_active ? 'Aktif' : 'Nonaktif'}</span>
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleActive(item)}
                            disabled={isSelf}
                            title={
                              isSelf
                                ? 'Tidak dapat menonaktifkan akun sendiri'
                                : item.is_active
                                  ? 'Nonaktifkan akun'
                                  : 'Aktifkan akun'
                            }
                            aria-label={item.is_active ? `Nonaktifkan ${item.name}` : `Aktifkan ${item.name}`}
                            className={`touch-target inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-40 ${
                              item.is_active
                                ? 'hover:bg-surface-muted hover:text-brand-600 dark:hover:text-brand-400'
                                : 'hover:bg-risk-low-bg hover:text-risk-low-ink'
                            }`}
                          >
                            <Icon name={item.is_active ? 'UserX' : 'UserCheck'} size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!loading && !error && users.length === 0 && (
          <p className="px-6 py-12 text-center text-sm font-medium text-ink-muted">
            Tidak ada akun pengguna yang sesuai dengan filter.
          </p>
        )}
      </Card>
    </div>
  );
}
