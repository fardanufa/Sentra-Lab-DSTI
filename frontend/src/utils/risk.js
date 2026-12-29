export const RISK_LEVELS = {
  critical: {
    key: 'critical',
    label: 'Kritis',
    range: '75–100',
    color: '#a33232',
    dotClass: 'bg-risk-critical',
    textClass: 'text-risk-critical',
    bgClass: 'bg-risk-critical-bg',
  },
  high: {
    key: 'high',
    label: 'Tinggi',
    range: '50–74,99',
    color: '#a45f12',
    dotClass: 'bg-risk-high',
    textClass: 'text-risk-high',
    bgClass: 'bg-risk-high-bg',
  },
  medium: {
    key: 'medium',
    label: 'Sedang',
    range: '25–49,99',
    color: '#2c6291',
    dotClass: 'bg-risk-medium',
    textClass: 'text-risk-medium',
    bgClass: 'bg-risk-medium-bg',
  },
  low: {
    key: 'low',
    label: 'Rendah',
    range: '0–24,99',
    color: '#0d7a72',
    dotClass: 'bg-risk-low',
    textClass: 'text-risk-low',
    bgClass: 'bg-risk-low-bg',
  },
};

export const RISK_ORDER = ['critical', 'high', 'medium', 'low'];

export function getRiskLevel(score) {
  if (score === null || score === undefined || Number.isNaN(Number(score))) {
    return null;
  }
  const value = Number(score);
  if (value >= 75) return RISK_LEVELS.critical;
  if (value >= 50) return RISK_LEVELS.high;
  if (value >= 25) return RISK_LEVELS.medium;
  return RISK_LEVELS.low;
}

/**
 * Formula rancangan SENTRA LAB:
 * R = 100 * (0.50 * V + 0.30 * K + 0.20 * U)
 */
export function calculateRiskScore({ v, k, u }) {
  if (u === null || u === undefined) return null;
  const raw = 100 * (0.5 * v + 0.3 * k + 0.2 * u);
  return Math.round(raw * 100) / 100;
}
