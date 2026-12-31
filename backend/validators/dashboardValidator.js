const { parsePositiveInt } = require('../utils/queryParams');

function validateDashboardQuery(query = {}) {
  const unit_id = query.unit_id !== undefined && query.unit_id !== ''
    ? parsePositiveInt(query.unit_id, 'unit_id')
    : undefined;
  const hours = query.hours !== undefined && query.hours !== ''
    ? Math.min(parsePositiveInt(query.hours, 'hours'), 720)
    : 24;

  return { unit_id, hours };
}

module.exports = {
  validateDashboardQuery,
};
