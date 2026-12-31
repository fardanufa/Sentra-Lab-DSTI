const dashboardService = require('../services/dashboardService');
const { validateDashboardQuery } = require('../validators/dashboardValidator');

async function summary(req, res, next) {
  try {
    const filters = validateDashboardQuery(req.query);
    const result = await dashboardService.getDashboardSummary({
      user: req.user,
      filters,
      req,
    });
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  summary,
};
