const riskService = require('../services/riskService');
const { validateRiskQuery, validateRiskAssetId } = require('../validators/riskValidator');

async function list(req, res, next) {
  try {
    const filters = validateRiskQuery(req.query);
    const result = await riskService.listRisks({ user: req.user, filters, req });
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function getByAsset(req, res, next) {
  try {
    const assetId = validateRiskAssetId(req.params.assetId);
    const result = await riskService.getAssetRisk({ user: req.user, assetId, req });
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function recalculate(req, res, next) {
  try {
    const result = await riskService.recalculateAllRisks({ user: req.user });
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  list,
  getByAsset,
  recalculate,
};
