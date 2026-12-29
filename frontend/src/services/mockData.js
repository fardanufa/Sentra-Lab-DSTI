import { DATA_ORIGINS, ROLES } from '../utils/constants';

/**
 * Data mock laboratorium untuk pengembangan Tahap 4 (T4-01).
 * Angka mengacu pada wireframe dokumen Perancangan Aplikasi SENTRA LAB v1.0 hal. 7.
 * Bukan data produksi dan bukan hasil pengukuran aktual.
 */
export const MOCK_USERS = [
  {
    id: 1,
    name: 'Administrator CSIRT',
    email: 'admin@sentra.lab.test',
    role: ROLES.ADMIN,
    unit_id: 1,
    unit_name: 'Unit TI & Keamanan',
  },
  {
    id: 2,
    name: 'PIC Unit Akademik',
    email: 'pic@sentra.lab.test',
    role: ROLES.PIC,
    unit_id: 2,
    unit_name: 'Unit Akademik',
  },
  {
    id: 3,
    name: 'Pengamat Lab',
    email: 'viewer@sentra.lab.test',
    role: ROLES.VIEWER,
    unit_id: null,
    unit_name: 'Lintas Unit (Baca)',
  },
];

export const MOCK_DEMO_HINT_EMAIL = 'admin@sentra.lab.test';
// Password seed dummy sesuai docs/RENCANA.md untuk lingkungan lab terisolasi.
export const MOCK_DEMO_PASSWORD = 'password123';

export const MOCK_DASHBOARD_SUMMARY = {
  data_origin: DATA_ORIGINS.DERIVED_LAB,
  updated_at: '2026-12-29T02:45:00Z',
  monitored_services: 5,
  source_label: 'laboratorium',
  kpis: {
    total_assets: { value: 30, data_origin: DATA_ORIGINS.SYNTHETIC },
    online_services: { value: 4, total: 5, data_origin: DATA_ORIGINS.OBSERVED_LAB },
    high_or_critical_risk: { value: 2, data_origin: DATA_ORIGINS.DERIVED_LAB },
  },
  hourly_traffic: {
    data_origin: DATA_ORIGINS.OBSERVED_LAB,
    series: [
      { hour: '00:00', requests: 24 },
      { hour: '02:00', requests: 42 },
      { hour: '04:00', requests: 38 },
      { hour: '06:00', requests: 86 },
      { hour: '08:00', requests: 61 },
      { hour: '10:00', requests: 112 },
      { hour: '12:00', requests: 74 },
      { hour: '14:00', requests: 103 },
      { hour: '16:00', requests: 81 },
      { hour: '18:00', requests: 94 },
      { hour: '20:00', requests: 68 },
      { hour: '23:00', requests: 52 },
    ],
  },
  risk_distribution: {
    data_origin: DATA_ORIGINS.DERIVED_LAB,
    items: [
      { level: 'critical', count: 1 },
      { level: 'high', count: 1 },
      { level: 'medium', count: 1 },
      { level: 'low', count: 2 },
    ],
  },
  services: {
    data_origin: DATA_ORIGINS.OBSERVED_LAB,
    items: [
      {
        id: 'AST-001',
        hostname: 'akademik.lab.test',
        unit_name: 'Unit Akademik',
        agent_name: 'VM-T01',
        status: 'online',
        response_ms: 18,
      },
      {
        id: 'AST-002',
        hostname: 'layanan.lab.test',
        unit_name: 'Unit Layanan',
        agent_name: 'VM-T02',
        status: 'online',
        response_ms: 25,
      },
      {
        id: 'AST-003',
        hostname: 'portal.lab.test',
        unit_name: 'Unit TI',
        agent_name: 'VM-T01',
        status: 'offline',
        response_ms: null,
      },
      {
        id: 'AST-004',
        hostname: 'arsip.lab.test',
        unit_name: 'Unit Administrasi',
        agent_name: 'VM-T02',
        status: 'online',
        response_ms: 31,
      },
      {
        id: 'AST-005',
        hostname: 'repositori.lab.test',
        unit_name: 'Unit Perpustakaan',
        agent_name: 'VM-T01',
        status: 'online',
        response_ms: 22,
      },
    ],
  },
};
