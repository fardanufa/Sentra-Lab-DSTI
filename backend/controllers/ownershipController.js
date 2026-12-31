const ownershipService = require('../services/ownershipService');
const {
  parseRequestId,
  validateOwnershipQuery,
  validateCreateOwnershipRequest,
  validateReviewOwnershipRequest,
} = require('../validators/ownershipValidator');

async function list(req, res, next) {
  try {
    const filters = validateOwnershipQuery(req.query);
    const result = await ownershipService.listRequests({ user: req.user, filters });
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parseRequestId(req.params.id);
    const result = await ownershipService.getRequestById({ user: req.user, id, req });
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = validateCreateOwnershipRequest(req.body);
    const request = await ownershipService.createRequest({ user: req.user, data, req });
    return res.status(201).json({ data: request });
  } catch (err) {
    return next(err);
  }
}

async function review(req, res, next) {
  try {
    const id = parseRequestId(req.params.id);
    const decision = validateReviewOwnershipRequest(req.body);
    const request = await ownershipService.reviewRequest({ user: req.user, id, decision });
    return res.status(200).json({ data: request });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  list,
  getById,
  create,
  review,
};
