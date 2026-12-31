import { ROLES, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../utils/constants';
import { ApiError, USE_MOCK, apiRequest } from './api';
import { MOCK_DEMO_PASSWORD, MOCK_USERS } from './mockData';
import { MOCK_UNITS } from './mockModuleData';

const MOCK_REGISTERED_USERS_KEY = 'sentra_lab_mock_users';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getRegisteredMockUsers() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MOCK_REGISTERED_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRegisteredMockUsers(list) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MOCK_REGISTERED_USERS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function toPublicUser(record) {
  if (!record) return null;
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    unit_id: record.unit_id,
    unit_code: record.unit_code,
    unit_name: record.unit_name,
    is_active: record.is_active !== false,
  };
}

async function hashMockPassword(password) {
  const input = `sentra-mock:${String(password)}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Simple non-cryptographic fallback only when SubtleCrypto is unavailable in HTTP mock lab
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16)}`;
}

export function getStoredSession() {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const rawUser = localStorage.getItem(USER_STORAGE_KEY);
  if (!token || !rawUser) return null;
  try {
    return { token, user: JSON.parse(rawUser) };
  } catch {
    clearSession();
    return null;
  }
}

export function saveSession({ token, user }) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export async function loginRequest({ email, password }) {
  if (USE_MOCK) {
    await delay(280);
    const normalized = String(email || '').trim().toLowerCase();
    const matchedSeed = MOCK_USERS.find(
      (item) =>
        item.email === normalized || item.email.split('@')[0] === normalized
    );
    if (matchedSeed) {
      if (password !== MOCK_DEMO_PASSWORD) {
        throw new ApiError('Email/username atau kata sandi tidak sesuai.', 401);
      }
      return {
        token: `mock-jwt-${matchedSeed.role}-${Date.now()}`,
        user: matchedSeed,
      };
    }

    const registered = getRegisteredMockUsers();
    const matchedCustom = registered.find(
      (item) =>
        item.email === normalized || item.email.split('@')[0] === normalized
    );
    const candidateHash = await hashMockPassword(password);
    if (!matchedCustom || matchedCustom.password_hash !== candidateHash) {
      throw new ApiError('Email/username atau kata sandi tidak sesuai.', 401);
    }

    const safeUser = toPublicUser(matchedCustom);
    return {
      token: `mock-jwt-${safeUser.role}-${Date.now()}`,
      user: safeUser,
    };
  }

  const normalizedEmail = String(email || '').trim().toLowerCase();
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: normalizedEmail, password }),
  });
}

export async function registerRequest({ name, email, password, unit_id }) {
  const normalizedName = String(name || '').trim();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const numericUnitId = Number(unit_id);

  if (USE_MOCK) {
    await delay(320);
    if (normalizedName.length < 2) {
      throw new ApiError('Nama lengkap minimal 2 karakter.', 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new ApiError('Format email tidak valid.', 400);
    }
    if (!password || String(password).length < 8) {
      throw new ApiError('Kata sandi minimal 8 karakter.', 400);
    }

    const unit = MOCK_UNITS.find((u) => u.id === numericUnitId);
    if (!unit) {
      throw new ApiError('Unit kerja tidak valid.', 400);
    }

    const registered = getRegisteredMockUsers();
    const exists =
      MOCK_USERS.some((u) => u.email.toLowerCase() === normalizedEmail) ||
      registered.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      throw new ApiError('Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.', 409);
    }

    const password_hash = await hashMockPassword(password);
    const newRecord = {
      id: Date.now(),
      name: normalizedName,
      email: normalizedEmail,
      role: ROLES.VIEWER,
      unit_id: unit.id,
      unit_code: unit.code,
      unit_name: unit.name,
      is_active: true,
      password_hash,
    };
    saveRegisteredMockUsers([newRecord, ...registered]);

    const safeUser = toPublicUser(newRecord);
    return {
      token: `mock-jwt-${safeUser.role}-${Date.now()}`,
      user: safeUser,
    };
  }

  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: normalizedName,
      email: normalizedEmail,
      password,
      unit_id: numericUnitId,
    }),
  });
}

export async function getCurrentUserRequest() {
  if (USE_MOCK) {
    const stored = getStoredSession();
    if (!stored?.user) {
      throw new ApiError('Autentikasi diperlukan.', 401);
    }
    const matchedSeed = MOCK_USERS.find((item) => item.email === stored.user.email);
    if (matchedSeed) return matchedSeed;

    const matchedCustom = getRegisteredMockUsers().find(
      (item) => item.email === stored.user.email
    );
    if (matchedCustom && matchedCustom.is_active !== false) {
      return toPublicUser(matchedCustom);
    }

    throw new ApiError('Akun tidak ditemukan atau tidak aktif.', 401);
  }

  const payload = await apiRequest('/auth/me');
  return payload.user;
}
