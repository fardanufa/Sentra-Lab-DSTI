const db = require('../utils/db');
const HttpError = require('../utils/httpError');
const { FORMULA_VERSION, calculateRisk } = require('../utils/riskFormula');
const assetRepository = require('../repositories/assetRepository');
const riskRepository = require('../repositories/riskRepository');
const auditService = require('./auditService');

function formatAssessmentRow(row) {
  const hasStored = row.assessment_id !== null && row.assessment_id !== undefined;
  const computed = calculateRisk({
    criticality: row.criticality,
    maxOpenVulnScore: row.max_open_vuln_score,
    totalChecks: row.total_checks_24h,
    failedChecks: row.failed_checks_24h,
  });

  const riskScore = hasStored && row.risk_score !== null ? Number(row.risk_score) : computed.risk_score;
  const riskLevel = hasStored ? row.risk_level : computed.risk_level;
  const vValue = hasStored && row.v_value !== null ? Number(row.v_value) : computed.v_value;
  const kValue = hasStored && row.k_value !== null ? Number(row.k_value) : computed.k_value;
  const uValue = hasStored && row.u_value !== null ? Number(row.u_value) : computed.u_value;

  return {
    asset_id: row.asset_id,
    asset_name: row.asset_name,
    hostname: row.hostname,
    unit_id: row.unit_id,
    unit_code: row.unit_code,
    unit_name: row.unit_name,
    criticality: row.criticality,
    max_open_vuln_score: Number(row.max_open_vuln_score || 0),
    open_vulnerabilities: Number(row.open_vulnerabilities || 0),
    total_checks_24h: Number(row.total_checks_24h || 0),
    failed_checks_24h: Number(row.failed_checks_24h || 0),
    risk_score: riskScore,
    risk_level: riskLevel,
    availability_status: riskScore === null ? 'belum_tersedia' : 'tersedia',
    v_value: vValue,
    k_value: kValue,
    u_value: uValue,
    formula_version: row.formula_version || FORMULA_VERSION,
    data_origin: row.data_origin || 'DERIVED_LAB',
    scored_at: row.scored_at || null,
    is_persisted: hasStored,
  };
}

function buildDistribution(items) {
  const distribution = {
    kritis: 0,
    tinggi: 0,
    sedang: 0,
    rendah: 0,
    belum_tersedia: 0,
  };

  let scoredCount = 0;
  let scoreSum = 0;

  for (const item of items) {
    if (item.risk_level && Object.prototype.hasOwnProperty.call(distribution, item.risk_level)) {
      distribution[item.risk_level] += 1;
      scoredCount += 1;
      scoreSum += item.risk_score;
    } else {
      distribution.belum_tersedia += 1;
    }
  }

  return {
    formula_version: FORMULA_VERSION,
    data_origin: 'DERIVED_LAB',
    total_assets: items.length,
    scored_assets: scoredCount,
    average_score: scoredCount > 0 ? Math.round((scoreSum / scoredCount) * 100) / 100 : null,
    distribution,
  };
}

async function recalculateAssetRisk(assetId, client = null) {
  const inputs = await riskRepository.getAssetRiskInputs(assetId, client);
  if (!inputs) {
    return null;
  }

  const computed = calculateRisk({
    criticality: inputs.criticality,
    maxOpenVulnScore: inputs.max_open_vuln_score,
    totalChecks: inputs.total_checks,
    failedChecks: inputs.failed_checks,
  });

  const saved = await riskRepository.insertRiskAssessment(
    {
      asset_id: inputs.asset_id,
      ...computed,
    },
    client
  );

  return {
    ...saved,
    risk_score: saved.risk_score !== null ? Number(saved.risk_score) : null,
    v_value: saved.v_value !== null ? Number(saved.v_value) : null,
    k_value: saved.k_value !== null ? Number(saved.k_value) : null,
    u_value: saved.u_value !== null ? Number(saved.u_value) : null,
  };
}

async function recalculateAllRisks({ user }) {
  return db.withTransaction(async (client) => {
    const assetIds = await riskRepository.listAllAssetIds(client);
    const results = [];

    for (const assetId of assetIds) {
      const assessment = await recalculateAssetRisk(assetId, client);
      if (assessment) {
        results.push(assessment);
      }
    }

    await auditService.recordAudit({
      actorId: user ? user.id : null,
      action: 'risk.recalculated',
      entity: 'risk_assessment',
      entityId: 'all',
      detail: {
        count: results.length,
        formula_version: FORMULA_VERSION,
      },
      client,
    });

    return {
      recalculated: results.length,
      formula_version: FORMULA_VERSION,
      data_origin: 'DERIVED_LAB',
      data: results,
    };
  });
}

async function listRisks({ user, filters, req }) {
  const effectiveFilters = { ...filters };

  if (user.role !== 'admin') {
    if (filters.unit_id !== undefined && Number(filters.unit_id) !== Number(user.unit_id)) {
      await auditService.recordAccessDenied({
        req,
        entity: 'risk_assessment',
        entityId: null,
        reason: `cross_unit_risks:${filters.unit_id}`,
      });
      throw new HttpError(403, 'Akses ditolak untuk data risiko unit lain', 'FORBIDDEN_UNIT');
    }

    if (filters.asset_id) {
      const asset = await assetRepository.findById(filters.asset_id);
      if (asset && Number(asset.unit_id) !== Number(user.unit_id)) {
        await auditService.recordAccessDenied({
          req,
          entity: 'risk_assessment',
          entityId: asset.id,
          reason: `cross_unit_asset_risks:${asset.unit_id}`,
        });
        throw new HttpError(403, 'Akses ditolak untuk data risiko aset unit lain', 'FORBIDDEN_UNIT');
      }
    }

    effectiveFilters.unit_id = user.unit_id;
  }

  const rawRows = await riskRepository.listLatestRisks(effectiveFilters);
  const allItems = rawRows.map(formatAssessmentRow);
  const summary = buildDistribution(allItems);

  const filtered = effectiveFilters.risk_level
    ? allItems.filter((item) => {
      if (effectiveFilters.risk_level === 'belum_tersedia') {
        return item.risk_level === null;
      }
      return item.risk_level === effectiveFilters.risk_level;
    })
    : allItems;

  filtered.sort((a, b) => {
    if (a.risk_score === null && b.risk_score === null) return a.asset_id.localeCompare(b.asset_id);
    if (a.risk_score === null) return 1;
    if (b.risk_score === null) return -1;
    if (b.risk_score !== a.risk_score) return b.risk_score - a.risk_score;
    return a.asset_id.localeCompare(b.asset_id);
  });

  const total = filtered.length;
  const offset = (effectiveFilters.page - 1) * effectiveFilters.limit;
  const pageData = filtered.slice(offset, offset + effectiveFilters.limit);

  return {
    data: pageData,
    summary,
    pagination: {
      page: effectiveFilters.page,
      limit: effectiveFilters.limit,
      total,
      total_pages: Math.ceil(total / effectiveFilters.limit) || 1,
    },
  };
}

async function getAssetRisk({ user, assetId, req }) {
  const asset = await assetRepository.findById(assetId);
  if (!asset) {
    throw new HttpError(404, 'Aset tidak ditemukan', 'ASSET_NOT_FOUND');
  }

  if (user.role !== 'admin' && Number(asset.unit_id) !== Number(user.unit_id)) {
    await auditService.recordAccessDenied({
      req,
      entity: 'risk_assessment',
      entityId: asset.id,
      reason: `cross_unit_risk_read:${asset.unit_id}`,
    });
    throw new HttpError(403, 'Akses ditolak untuk data risiko aset unit lain', 'FORBIDDEN_UNIT');
  }

  const [rows, history] = await Promise.all([
    riskRepository.listLatestRisks({ asset_id: asset.id }),
    riskRepository.listRiskHistory(asset.id, 30),
  ]);

  const current = rows[0] ? formatAssessmentRow(rows[0]) : null;
  const formattedHistory = history.map((item) => ({
    ...item,
    risk_score: item.risk_score !== null ? Number(item.risk_score) : null,
    v_value: item.v_value !== null ? Number(item.v_value) : null,
    k_value: item.k_value !== null ? Number(item.k_value) : null,
    u_value: item.u_value !== null ? Number(item.u_value) : null,
  }));

  return {
    data: current,
    history: formattedHistory,
  };
}

module.exports = {
  recalculateAssetRisk,
  recalculateAllRisks,
  listRisks,
  getAssetRisk,
};
