export const APP_NAME = 'SENTRA LAB';
export const APP_ENV_LABEL = 'Lab Terisolasi';

export const TOKEN_STORAGE_KEY = 'sentra_lab_token';
export const USER_STORAGE_KEY = 'sentra_lab_user';

export const ROLES = {
  ADMIN: 'admin',
  PIC: 'pic',
  VIEWER: 'viewer',
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Admin',
  [ROLES.PIC]: 'PIC Unit',
  [ROLES.VIEWER]: 'Viewer',
};

export const DATA_ORIGINS = {
  OBSERVED_LAB: 'OBSERVED_LAB',
  SYNTHETIC: 'SYNTHETIC',
  DERIVED_LAB: 'DERIVED_LAB',
};

export const DATA_ORIGIN_META = {
  [DATA_ORIGINS.OBSERVED_LAB]: {
    code: 'OBSERVED_LAB',
    label: 'Observasi Lab',
    description: 'OBSERVED_LAB — Data aktual dari layanan/VM di laboratorium terisolasi.',
    tone: 'teal',
  },
  [DATA_ORIGINS.SYNTHETIC]: {
    code: 'SYNTHETIC',
    label: 'Simulasi Lab',
    description: 'SYNTHETIC — Data simulasi atau skenario uji untuk demonstrasi.',
    tone: 'amber',
  },
  [DATA_ORIGINS.DERIVED_LAB]: {
    code: 'DERIVED_LAB',
    label: 'Kalkulasi Sistem',
    description: 'DERIVED_LAB — Hasil agregasi dan perhitungan skor dari data laboratorium.',
    tone: 'blue',
  },
};

export const NAV_ITEMS = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    path: '/',
    icon: 'LayoutDashboard',
    roles: [ROLES.ADMIN, ROLES.PIC, ROLES.VIEWER],
  },
  {
    key: 'assets',
    label: 'Aset Digital',
    path: '/assets',
    icon: 'Globe',
    roles: [ROLES.ADMIN, ROLES.PIC, ROLES.VIEWER],
  },
  {
    key: 'logs',
    label: 'Log & Uptime',
    path: '/logs',
    icon: 'Activity',
    roles: [ROLES.ADMIN, ROLES.PIC, ROLES.VIEWER],
  },
  {
    key: 'vulnerabilities',
    label: 'Kerentanan',
    path: '/vulnerabilities',
    icon: 'ShieldAlert',
    roles: [ROLES.ADMIN, ROLES.PIC, ROLES.VIEWER],
  },
  {
    key: 'risks',
    label: 'Risiko',
    path: '/risks',
    icon: 'BarChart3',
    roles: [ROLES.ADMIN, ROLES.PIC, ROLES.VIEWER],
  },
  {
    key: 'governance',
    label: 'Tata Kelola',
    path: '/governance',
    icon: 'FileCheck2',
    roles: [ROLES.ADMIN, ROLES.PIC, ROLES.VIEWER],
  },
  {
    key: 'users',
    label: 'Pengguna',
    path: '/users',
    icon: 'Users',
    roles: [ROLES.ADMIN],
  },
  {
    key: 'audit',
    label: 'Audit Log',
    path: '/audit-logs',
    icon: 'History',
    roles: [ROLES.ADMIN],
  },
];
