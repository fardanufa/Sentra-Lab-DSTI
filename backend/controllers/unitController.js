const unitRepository = require('../repositories/unitRepository');

async function list(req, res, next) {
  try {
    const units = await unitRepository.listUnits();
    return res.status(200).json({ data: units });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  list,
};
