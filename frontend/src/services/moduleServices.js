import { DATA_ORIGINS } from '../utils/constants';
import { USE_MOCK, apiRequest, normalizePagination } from './api';
import {
  MOCK_ASSETS,
  MOCK_AUDIT_LOGS,
  MOCK_LOG_EVENTS,
  MOCK_NOTIFICATIONS,
  MOCK_OWNERSHIP_REQUESTS,
  MOCK_RISK_ITEMS,
  MOCK_UNITS,
  MOCK_USERS_DIRECTORY,
  MOCK_VULNERABILITIES,
} from './mockModuleData';

function toQueryString(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      sp.set(key, String(value));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

function summarizeAuditDetail(action, entityId, detail) {
  if (detail?.summary) return detail.summary;
  if (detail?.reason) return `Alasan: ${detail.reason}`;
  if (detail?.ownership_action) {
    return `Pembaruan kepemilikan (${detail.ownership_action})${entityId ? ` untuk ${entityId}` : ''}`;
  }
  if (detail?.changes && typeof detail.changes === 'object') {
    const keys = Object.keys(detail.changes);
    if (keys.length > 0) return `Perubahan field: ${keys.join(', ')}`;
  }
  if (detail?.name) return `${action}: ${detail.name}`;
  if (detail?.sim_code) return `${detail.sim_code}${detail.status ? ` → ${detail.status}` : ''}`;
  if (detail?.email && action?.startsWith('user.')) return `${action}: ${detail.email}`;
  if (detail?.count !== undefined) return `Hitung ulang risiko (${detail.count} aset)`;
  return action || 'Aktivitas sistem';
}

export function normalizeAuditLog(row = {}) {
  const detail = row.detail && typeof row.detail === 'object' ? row.detail : {};
  return {
    ...row,
    actor_name: row.actor_name || row.actor_email || 'Sistem',
    actor_role: row.actor_role || detail.role || '',
    entity_id: row.entity_id ?? '—',
    detail: {
      ...detail,
      summary: summarizeAuditDetail(row.action, row.entity_id, detail),
    },
  };
}

export function normalizeAsset(row = {}) {
  return {
    ...row,
    unit_name: row.unit_name || row.unit_code || '—',
    pic_name: row.pic_name || null,
  };
}

export function normalizeLogEvent(row = {}) {
  const payload = row.payload && typeof row.payload === 'object' ? row.payload : {};
  const rawTime = row.request_time ?? payload.request_time ?? payload.duration_s;
  const parsedTime =
    rawTime !== undefined && rawTime !== null && !Number.isNaN(Number(rawTime))
      ? Number(rawTime)
      : payload.response_ms !== undefined && !Number.isNaN(Number(payload.response_ms))
        ? Number(payload.response_ms) / 1000
        : 0;
  const rawStatus = row.status ?? payload.status ?? payload.http_status;
  return {
    ...row,
    method: row.method || payload.method || payload.request_method || 'GET',
    path: row.path || payload.path || payload.uri || payload.url || '/',
    status: rawStatus !== undefined && rawStatus !== null ? Number(rawStatus) : 0,
    request_time: parsedTime,
    test_id: row.test_id || payload.test_id || payload.x_test_id || '—',
    unit_name: row.unit_name || row.unit_code || '—',
  };
}

export function normalizeVulnerability(row = {}) {
  const numericScore =
    row.score !== null && row.score !== undefined && !Number.isNaN(Number(row.score))
      ? Number(row.score)
      : 0;
  return {
    ...row,
    score: numericScore,
    unit_name: row.unit_name || row.unit_code || '—',
    hostname: row.hostname || row.asset_name || row.asset_id || '—',
  };
}

function toNullableNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
}

export function normalizeRiskItem(row = {}) {
  const riskScore = toNullableNumber(row.risk_score);
  return {
    ...row,
    name: row.name || row.asset_name || row.asset_id || '—',
    unit_name: row.unit_name || row.unit_code || '—',
    v_value: toNullableNumber(row.v_value),
    k_value: toNullableNumber(row.k_value),
    u_value: toNullableNumber(row.u_value),
    risk_score: riskScore,
    risk_level: row.risk_level || null,
    availability_status: row.availability_status || (riskScore === null ? 'belum_tersedia' : 'tersedia'),
  };
}

export function normalizeOwnershipRequest(row = {}) {
  return {
    ...row,
    hostname: row.hostname || row.asset_name || row.asset_id || '—',
    unit_name: row.unit_name || row.requester_unit_code || row.asset_unit_code || '—',
    requester_name: row.requester_name || row.requester_email || 'Pengguna Lab',
    reviewer_name: row.reviewer_name || null,
  };
}

export async function listAssets({ page = 1, limit = 6, search = '', unit_id, criticality, user } = {}) {
  if (USE_MOCK) {
    let rows = [...MOCK_ASSETS];
    if (user && user.role !== 'admin' && user.unit_id) {
      rows = rows.filter((item) => item.unit_id === user.unit_id);
    }
    if (unit_id) rows = rows.filter((item) => item.unit_id === Number(unit_id));
    if (criticality) rows = rows.filter((item) => item.criticality === criticality);
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter(
        (item) =>
          item.id.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.hostname.toLowerCase().includes(q)
      );
    }
    const total = rows.length;
    const start = (page - 1) * limit;
    return {
      data: rows.slice(start, start + limit).map(normalizeAsset),
      pagination: normalizePagination({ page, limit, total }),
    };
  }

  const res = await apiRequest(`/assets${toQueryString({ page, limit, search, unit_id, criticality })}`);
  return {
    data: (res.data || []).map(normalizeAsset),
    pagination: normalizePagination(res.pagination),
  };
}

export async function getAssetDetail(id) {
  if (USE_MOCK) {
    const asset = MOCK_ASSETS.find((item) => item.id === id) || null;
    const history = MOCK_AUDIT_LOGS.filter((log) => log.entity === 'asset' && log.entity_id === id);
    return {
      data: asset ? normalizeAsset(asset) : null,
      history: history.map(normalizeAuditLog),
    };
  }
  const res = await apiRequest(`/assets/${id}`);
  return {
    data: res.data ? normalizeAsset(res.data) : null,
    history: (res.history || []).map(normalizeAuditLog),
  };
}

export async function createAsset(payload) {
  if (USE_MOCK) {
    const created = normalizeAsset({
      id: `AST-${String(MOCK_ASSETS.length + 31).padStart(3, '0')}`,
      ...payload,
    });
    return { data: created };
  }

  const body = {
    name: payload.name,
    hostname: payload.hostname,
    ip: payload.ip,
    endpoint: payload.endpoint,
    unit_id: Number(payload.unit_id),
    criticality: payload.criticality,
    data_origin: payload.data_origin || DATA_ORIGINS.SYNTHETIC,
  };
  if (payload.id) body.id = payload.id;
  if (payload.pic_user_id !== undefined && payload.pic_user_id !== '') {
    body.pic_user_id = payload.pic_user_id === null ? null : Number(payload.pic_user_id);
  }

  const res = await apiRequest('/assets', { method: 'POST', body: JSON.stringify(body) });
  return { data: res.data ? normalizeAsset(res.data) : null };
}

export async function updateAsset(id, updates) {
  if (USE_MOCK) {
    return { data: normalizeAsset({ id, ...updates }) };
  }
  const res = await apiRequest(`/assets/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return { data: res.data ? normalizeAsset(res.data) : null };
}

export async function deleteAsset(id) {
  if (USE_MOCK) return { data: { id } };
  return apiRequest(`/assets/${id}`, { method: 'DELETE' });
}

export async function listAuditLogs({
  page = 1,
  limit = 20,
  action = '',
  entity = '',
  entity_id = '',
  search = '',
  from = '',
  to = '',
} = {}) {
  if (USE_MOCK) {
    const q = search.trim().toLowerCase();
    const fromMs = from ? new Date(from).getTime() : null;
    const toMs = to ? new Date(to).getTime() : null;
    const rows = MOCK_AUDIT_LOGS.filter((row) => {
      if (action && row.action !== action) return false;
      if (entity && row.entity !== entity) return false;
      if (entity_id && row.entity_id !== entity_id) return false;
      if (q) {
        const hay = `${row.actor_name || ''} ${row.action || ''} ${row.entity_id || ''} ${row.detail?.summary || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (fromMs || toMs) {
        const ts = new Date(row.created_at).getTime();
        if (!Number.isNaN(ts)) {
          if (fromMs && ts < fromMs) return false;
          if (toMs && ts > toMs) return false;
        }
      }
      return true;
    });
    const start = (page - 1) * limit;
    return {
      data: rows.slice(start, start + limit).map(normalizeAuditLog),
      pagination: normalizePagination({ page, limit, total: rows.length }),
    };
  }
  const res = await apiRequest(
    `/audit-logs${toQueryString({ page, limit, action, entity, entity_id, search, from, to })}`
  );
  return {
    data: (res.data || []).map(normalizeAuditLog),
    pagination: normalizePagination(res.pagination),
  };
}

export async function listLogs({
  page = 1,
  limit = 50,
  source = '',
  search = '',
  asset_id,
  unit_id,
  from = '',
  to = '',
} = {}) {
  if (USE_MOCK) {
    const q = search.trim().toLowerCase();
    const fromMs = from ? new Date(from).getTime() : null;
    const toMs = to ? new Date(to).getTime() : null;
    const rows = MOCK_LOG_EVENTS.filter((item) => {
      if (source && item.source !== source) return false;
      if (asset_id && item.asset_id !== asset_id) return false;
      if (fromMs || toMs) {
        const ts = new Date(item.event_at).getTime();
        if (!Number.isNaN(ts)) {
          if (fromMs && ts < fromMs) return false;
          if (toMs && ts > toMs) return false;
        }
      }
      if (!q) return true;
      return (
        item.hostname.toLowerCase().includes(q) ||
        item.path.toLowerCase().includes(q) ||
        item.event_id.toLowerCase().includes(q) ||
        item.test_id.toLowerCase().includes(q)
      );
    });
    const start = (page - 1) * limit;
    return {
      data: rows.slice(start, start + limit).map(normalizeLogEvent),
      pagination: normalizePagination({ page, limit, total: rows.length }),
    };
  }

  const res = await apiRequest(
    `/logs${toQueryString({ page, limit, source, search, asset_id, unit_id, from, to })}`
  );
  return {
    data: (res.data || []).map(normalizeLogEvent),
    pagination: normalizePagination(res.pagination),
  };
}

export async function getUptimeSummary({ page = 1, limit = 20, status = '', hours = 24, asset_id, unit_id } = {}) {
  if (USE_MOCK) {
    return {
      data: [],
      summary: null,
      pagination: normalizePagination({ page, limit, total: 0 }),
    };
  }

  const res = await apiRequest(`/uptime${toQueryString({ page, limit, status, hours, asset_id, unit_id })}`);
  return {
    data: res.data || [],
    summary: res.summary || null,
    pagination: normalizePagination(res.pagination),
  };
}

export async function listVulnerabilities({
  page = 1,
  limit = 50,
  status = '',
  severity = '',
  search = '',
  asset_id,
  unit_id,
  user,
} = {}) {
  if (USE_MOCK) {
    const q = search.trim().toLowerCase();
    const rows = MOCK_VULNERABILITIES.filter((item) => {
      if (user && user.role !== 'admin' && user.unit_id && item.unit_id !== user.unit_id) {
        return false;
      }
      if (status && item.status !== status) return false;
      if (asset_id && item.asset_id !== asset_id) return false;
      if (!q) return true;
      return (
        item.sim_code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.hostname.toLowerCase().includes(q)
      );
    });
    const start = (page - 1) * limit;
    return {
      data: rows.slice(start, start + limit).map(normalizeVulnerability),
      pagination: normalizePagination({ page, limit, total: rows.length }),
    };
  }

  const res = await apiRequest(
    `/vulnerabilities${toQueryString({ page, limit, status, severity, search, asset_id, unit_id })}`
  );
  return {
    data: (res.data || []).map(normalizeVulnerability),
    pagination: normalizePagination(res.pagination),
  };
}

export async function createVulnerability(payload) {
  if (USE_MOCK) {
    return { data: normalizeVulnerability({ id: Date.now(), ...payload }) };
  }
  const res = await apiRequest('/vulnerabilities', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return { data: res.data ? normalizeVulnerability(res.data) : null };
}

export async function updateVulnerability(id, updates) {
  if (USE_MOCK) {
    return { data: normalizeVulnerability({ id, ...updates }) };
  }
  const res = await apiRequest(`/vulnerabilities/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return { data: res.data ? normalizeVulnerability(res.data) : null };
}

export async function listRisks({ page = 1, limit = 50, risk_level = '', search = '', asset_id, unit_id } = {}) {
  if (USE_MOCK) {
    const q = search.trim().toLowerCase();
    const allNormalized = MOCK_RISK_ITEMS.map(normalizeRiskItem);
    const summary = {
      kritis: allNormalized.filter((r) => r.risk_level === 'kritis').length,
      tinggi: allNormalized.filter((r) => r.risk_level === 'tinggi').length,
      sedang: allNormalized.filter((r) => r.risk_level === 'sedang').length,
      rendah: allNormalized.filter((r) => r.risk_level === 'rendah').length,
      belum_tersedia: allNormalized.filter((r) => r.risk_level === null).length,
    };
    const rows = allNormalized.filter((item) => {
      if (risk_level === 'belum_tersedia' && item.risk_level !== null) return false;
      if (risk_level && risk_level !== 'belum_tersedia' && item.risk_level !== risk_level) return false;
      if (asset_id && item.asset_id !== asset_id) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.hostname.toLowerCase().includes(q) ||
        item.asset_id.toLowerCase().includes(q)
      );
    });
    const start = (page - 1) * limit;
    return {
      data: rows.slice(start, start + limit),
      summary,
      pagination: normalizePagination({ page, limit, total: rows.length }),
    };
  }

  const res = await apiRequest(
    `/risks${toQueryString({ page, limit, risk_level, search, asset_id, unit_id })}`
  );
  return {
    data: (res.data || []).map(normalizeRiskItem),
    summary: res.summary || null,
    pagination: normalizePagination(res.pagination),
  };
}

export async function recalculateRisks() {
  if (USE_MOCK) {
    return { recalculated: MOCK_RISK_ITEMS.length };
  }
  return apiRequest('/risks/recalculate', { method: 'POST' });
}

export async function listOwnershipRequests({
  page = 1,
  limit = 50,
  status = '',
  action = '',
  asset_id,
  unit_id,
  from = '',
  to = '',
} = {}) {
  if (USE_MOCK) {
    const fromMs = from ? new Date(from).getTime() : null;
    const toMs = to ? new Date(to).getTime() : null;
    const rows = MOCK_OWNERSHIP_REQUESTS.filter((item) => {
      if (status && item.status !== status) return false;
      if (action && item.action !== action) return false;
      if (asset_id && item.asset_id !== asset_id) return false;
      if (unit_id && item.asset_unit_id !== Number(unit_id) && item.unit_id !== Number(unit_id)) return false;
      if (fromMs || toMs) {
        const ts = new Date(item.created_at).getTime();
        if (!Number.isNaN(ts)) {
          if (fromMs && ts < fromMs) return false;
          if (toMs && ts > toMs) return false;
        }
      }
      return true;
    });
    const start = (page - 1) * limit;
    return {
      data: rows.slice(start, start + limit).map(normalizeOwnershipRequest),
      pagination: normalizePagination({ page, limit, total: rows.length }),
    };
  }

  const res = await apiRequest(
    `/ownership-requests${toQueryString({ page, limit, status, action, asset_id, unit_id, from, to })}`
  );
  return {
    data: (res.data || []).map(normalizeOwnershipRequest),
    pagination: normalizePagination(res.pagination),
  };
}

export async function createOwnershipRequest({ asset_id, action, reason, user }) {
  if (USE_MOCK) {
    const asset = MOCK_ASSETS.find((a) => a.id === asset_id);
    return {
      data: normalizeOwnershipRequest({
        id: Date.now(),
        asset_id,
        hostname: asset?.hostname || asset_id,
        requester_name: user?.name || 'Pengguna Lab',
        unit_name: user?.unit_name || 'Unit Teknologi Informasi',
        action,
        reason,
        status: 'pending',
        reviewer_name: null,
        created_at: new Date().toISOString(),
        data_origin: DATA_ORIGINS.SYNTHETIC,
      }),
    };
  }

  const res = await apiRequest('/ownership-requests', {
    method: 'POST',
    body: JSON.stringify({ asset_id, action, reason }),
  });
  return { data: res.data ? normalizeOwnershipRequest(res.data) : null };
}

export async function reviewOwnershipRequest(id, { status, review_note = null, reviewer_name = null }) {
  if (USE_MOCK) {
    return {
      data: {
        id,
        status,
        review_note,
        reviewer_name: reviewer_name || 'Admin SENTRA',
        reviewed_at: new Date().toISOString(),
      },
    };
  }

  const res = await apiRequest(`/ownership-requests/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status, review_note }),
  });
  return { data: res.data ? normalizeOwnershipRequest(res.data) : null };
}

export async function listUnits() {
  if (USE_MOCK) {
    return { data: MOCK_UNITS };
  }
  const res = await apiRequest('/units');
  return { data: res.data || [] };
}

export async function listUsers({ page = 1, limit = 100, role = '', unit_id, is_active, search = '' } = {}) {
  if (USE_MOCK) {
    const q = search.trim().toLowerCase();
    const rows = MOCK_USERS_DIRECTORY.filter((u) => {
      if (role && u.role !== role) return false;
      if (unit_id && Number(u.unit_id) !== Number(unit_id)) return false;
      if (is_active !== undefined && u.is_active !== is_active) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.unit_name.toLowerCase().includes(q)
      );
    });
    const start = (page - 1) * limit;
    return {
      data: rows.slice(start, start + limit),
      pagination: normalizePagination({ page, limit, total: rows.length }),
    };
  }

  const res = await apiRequest(
    `/users${toQueryString({ page, limit, role, unit_id, is_active, search })}`
  );
  return {
    data: res.data || [],
    pagination: normalizePagination(res.pagination),
  };
}

export async function createUser(payload) {
  if (USE_MOCK) {
    const unit = MOCK_UNITS.find((u) => u.id === Number(payload.unit_id)) || MOCK_UNITS[0];
    return {
      data: {
        id: Date.now(),
        name: payload.name,
        email: payload.email,
        role: payload.role,
        unit_id: unit.id,
        unit_code: unit.code,
        unit_name: unit.name,
        is_active: true,
      },
    };
  }

  const res = await apiRequest('/users', {
    method: 'POST',
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: payload.role,
      unit_id: Number(payload.unit_id),
    }),
  });
  return { data: res.data || null };
}

export async function updateUser(id, updates) {
  if (USE_MOCK) {
    return { data: { id, ...updates } };
  }

  const res = await apiRequest(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return { data: res.data || null };
}

export function getMockLogs() {
  return MOCK_LOG_EVENTS;
}

export function getMockVulnerabilities() {
  return MOCK_VULNERABILITIES;
}

export function getMockRisks() {
  return MOCK_RISK_ITEMS;
}

export function getMockOwnershipRequests() {
  return MOCK_OWNERSHIP_REQUESTS;
}

export function getMockUsersDirectory() {
  return MOCK_USERS_DIRECTORY;
}

export function getMockNotifications() {
  return MOCK_NOTIFICATIONS;
}
