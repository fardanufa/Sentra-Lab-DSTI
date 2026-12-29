import { useMemo, useState } from 'react';
import { getMockUsersDirectory } from '../../services/moduleServices';
import { DATA_ORIGINS, ROLE_LABELS, ROLES } from '../../utils/constants';
import { Button, Card, DataOriginBadge, StatusDot } from '../atoms';
import { PageHeader, SearchBar } from '../molecules';

const ROLE_DOT_TONES = {
  [ROLES.ADMIN]: 'teal',
  [ROLES.PIC]: 'blue',
  [ROLES.VIEWER]: 'neutral',
};

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function UsersPage() {
  const [users, setUsers] = useState(() => getMockUsersDirectory());
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.unit_name.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  function toggleActive(id) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, is_active: !u.is_active } : u))
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengguna"
        description="Daftar akun laboratorium, pembagian unit dummy, dan penugasan peran RBAC."
        actions={<DataOriginBadge origin={DATA_ORIGINS.SYNTHETIC} />}
      />

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            id="users-search"
            value={search}
            onChange={setSearch}
            placeholder="Cari nama, email, atau unit"
            className="w-full sm:w-72"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter peran pengguna"
            className="h-10 rounded-lg border border-line bg-surface-card px-3 text-[13px] font-medium text-ink transition-colors hover:border-line-strong focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            <option value="">Semua peran</option>
            <option value={ROLES.ADMIN}>Admin</option>
            <option value={ROLES.PIC}>PIC Unit</option>
            <option value={ROLES.VIEWER}>Viewer</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left">
            <thead>
              <tr className="border-b border-line-subtle bg-surface-elevated text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-3">Pengguna</th>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3">Peran</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-surface-elevated">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-navy-900 to-teal-700 text-[11.5px] font-bold text-white">
                        {getInitials(item.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold text-ink">{item.name}</p>
                        <p className="truncate text-[12px] text-ink-muted">{item.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[13px] font-medium text-ink-secondary">
                    {item.unit_name}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusDot
                      tone={ROLE_DOT_TONES[item.role] || 'neutral'}
                      label={ROLE_LABELS[item.role] || item.role}
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusDot
                      tone={item.is_active ? 'teal' : 'red'}
                      label={item.is_active ? 'Aktif' : 'Nonaktif'}
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Button variant="ghost" size="sm" onClick={() => toggleActive(item.id)}>
                      {item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <p className="px-6 py-12 text-center text-sm font-medium text-ink-muted">
            Tidak ada akun pengguna yang sesuai dengan filter.
          </p>
        )}
      </Card>
    </div>
  );
}