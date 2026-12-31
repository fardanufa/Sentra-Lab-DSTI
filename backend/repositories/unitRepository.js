const db = require('../utils/db');

async function listUnits() {
  const result = await db.query(
    `
      SELECT id, code, name
      FROM units
      ORDER BY id ASC
    `
  );
  return result.rows;
}

async function findById(id, client = null) {
  const executor = client || db;
  const result = await executor.query(
    'SELECT id, code, name FROM units WHERE id = $1 LIMIT 1',
    [id]
  );
  return result.rows[0] || null;
}

module.exports = {
  listUnits,
  findById,
};
