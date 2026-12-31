const HttpError = require('./httpError');

const FORMULA_VERSION = 'v1';

const CRITICALITY_WEIGHTS = Object.freeze({
  rendah: 0.25,
  sedang: 0.5,
  tinggi: 0.75,
  sangat_tinggi: 1.0,
});

function roundTo(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function classifyRiskLevel(score) {
  if (score === null || score === undefined) return null;
  if (score >= 75) return 'kritis';
  if (score >= 50) return 'tinggi';
  if (score >= 25) return 'sedang';
  return 'rendah';
}

function calculateRisk({ criticality, maxOpenVulnScore = 0, totalChecks = 0, failedChecks = 0 }) {
  const kWeight = CRITICALITY_WEIGHTS[criticality];
  if (kWeight === undefined) {
    throw new HttpError(400, `Nilai criticality tidak dikenal: ${criticality}`, 'VALIDATION_ERROR');
  }

  const numericMaxVuln = Number(maxOpenVulnScore) || 0;
  const clampedVuln = Math.min(Math.max(numericMaxVuln, 0), 10);
  const vValue = roundTo(clampedVuln / 10, 3);
  const kValue = roundTo(kWeight, 3);

  const safeTotal = Number(totalChecks) || 0;
  const safeFailed = Math.min(Math.max(Number(failedChecks) || 0, 0), safeTotal);

  if (safeTotal <= 0) {
    return {
      risk_score: null,
      risk_level: null,
      v_value: vValue,
      k_value: kValue,
      u_value: null,
      formula_version: FORMULA_VERSION,
      data_origin: 'DERIVED_LAB',
    };
  }

  const uValue = roundTo(safeFailed / safeTotal, 3);
  const rawScore = 100 * (0.5 * vValue + 0.3 * kValue + 0.2 * uValue);
  const riskScore = Math.min(Math.max(roundTo(rawScore, 2), 0), 100);

  return {
    risk_score: riskScore,
    risk_level: classifyRiskLevel(riskScore),
    v_value: vValue,
    k_value: kValue,
    u_value: uValue,
    formula_version: FORMULA_VERSION,
    data_origin: 'DERIVED_LAB',
  };
}

module.exports = {
  FORMULA_VERSION,
  CRITICALITY_WEIGHTS,
  classifyRiskLevel,
  calculateRisk,
};
