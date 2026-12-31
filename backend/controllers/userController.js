const userService = require('../services/userService');
const {
  parseUserId,
  validateUserQuery,
  validateCreateUser,
  validateUpdateUser,
} = require('../validators/userValidator');

async function list(req, res, next) {
  try {
    const filters = validateUserQuery(req.query);
    const result = await userService.listUsers({ filters });
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = validateCreateUser(req.body);
    const user = await userService.createUser({ actor: req.user, data });
    return res.status(201).json({ data: user });
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parseUserId(req.params.id);
    const updates = validateUpdateUser(req.body);
    const user = await userService.updateUser({ actor: req.user, id, updates });
    return res.status(200).json({ data: user });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  list,
  create,
  update,
};
