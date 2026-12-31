const db = require('../utils/db');
const HttpError = require('../utils/httpError');
const assetRepository = require('../repositories/assetRepository');
const ownershipRepository = require('../repositories/ownershipRepository');
const auditService = require('./auditService');

async function listRequests({ user, filters }) {
  const effectiveFilters = { ...filters };
  if (user.role !== 'admin') {
    effectiveFilters.scope_unit_id = user.unit_id;
    effectiveFilters.scope_requester_id = user.id;
  }

  const { rows, total } = await ownershipRepository.listRequests(effectiveFilters);
  return {
    data: rows,
    pagination: {
      page: effectiveFilters.page,
      limit: effectiveFilters.limit,
      total,
      total_pages: Math.ceil(total / effectiveFilters.limit) || 1,
    },
  };
}

async function getRequestById({ user, id, req }) {
  const request = await ownershipRepository.findById(id);
  if (!request) {
    throw new HttpError(404, 'Pengajuan kepemilikan tidak ditemukan', 'REQUEST_NOT_FOUND');
  }

  const isAllowed = user.role === 'admin'
    || Number(request.requester_id) === Number(user.id)
    || Number(request.asset_unit_id) === Number(user.unit_id);

  if (!isAllowed) {
    await auditService.recordAccessDenied({
      req,
      entity: 'ownership_request',
      entityId: request.id,
      reason: `cross_unit_ownership_read:${request.asset_unit_id}`,
    });
    throw new HttpError(403, 'Akses ditolak untuk pengajuan unit lain', 'FORBIDDEN_UNIT');
  }

  const history = await auditService.getEntityHistory('ownership_request', request.id);
  return { data: request, history };
}

async function createRequest({ user, data, req }) {
  return db.withTransaction(async (client) => {
    const asset = await assetRepository.findById(data.asset_id, client);
    if (!asset) {
      throw new HttpError(404, 'Aset tidak ditemukan', 'ASSET_NOT_FOUND');
    }

    if (data.action === 'release' && Number(asset.unit_id) !== Number(user.unit_id)) {
      await auditService.recordAccessDenied({
        req,
        entity: 'ownership_request',
        entityId: asset.id,
        reason: `release_other_unit_asset:${asset.unit_id}`,
      });
      throw new HttpError(403, 'PIC hanya dapat mengajukan pelepasan aset milik unitnya', 'FORBIDDEN_UNIT');
    }

    if (
      data.action === 'claim'
      && Number(asset.unit_id) === Number(user.unit_id)
      && Number(asset.pic_user_id) === Number(user.id)
    ) {
      throw new HttpError(409, 'Aset ini sudah menjadi tanggung jawab Anda', 'ALREADY_OWNER');
    }

    const duplicate = await ownershipRepository.findPendingDuplicate(
      {
        assetId: asset.id,
        requesterId: user.id,
        action: data.action,
      },
      client
    );
    if (duplicate) {
      throw new HttpError(
        409,
        'Masih ada pengajuan pending serupa untuk aset ini',
        'DUPLICATE_PENDING_REQUEST'
      );
    }

    const created = await ownershipRepository.createRequest(
      {
        asset_id: asset.id,
        requester_id: user.id,
        action: data.action,
        reason: data.reason,
      },
      client
    );

    await auditService.recordAudit({
      actorId: user.id,
      action: 'ownership_request.created',
      entity: 'ownership_request',
      entityId: created.id,
      detail: {
        asset_id: created.asset_id,
        action: created.action,
        reason: created.reason,
        status: created.status,
      },
      client,
    });

    return created;
  });
}

async function reviewRequest({ user, id, decision }) {
  return db.withTransaction(async (client) => {
    const locked = await ownershipRepository.lockById(id, client);
    if (!locked) {
      throw new HttpError(404, 'Pengajuan kepemilikan tidak ditemukan', 'REQUEST_NOT_FOUND');
    }

    if (locked.status !== 'pending') {
      throw new HttpError(
        409,
        `Pengajuan sudah diproses dengan status ${locked.status}`,
        'REQUEST_ALREADY_REVIEWED'
      );
    }

    const current = await ownershipRepository.findById(id, client);

    if (decision.status === 'approved') {
      const existingAsset = await assetRepository.findById(current.asset_id, client);
      if (!existingAsset) {
        throw new HttpError(404, 'Aset terkait tidak ditemukan', 'ASSET_NOT_FOUND');
      }

      const assetUpdates = current.action === 'claim'
        ? { unit_id: current.requester_unit_id, pic_user_id: current.requester_id }
        : { pic_user_id: null };

      const updatedAsset = await assetRepository.updateAsset(current.asset_id, assetUpdates, client);
      const changes = {};
      for (const key of Object.keys(assetUpdates)) {
        if (existingAsset[key] !== updatedAsset[key]) {
          changes[key] = { before: existingAsset[key], after: updatedAsset[key] };
        }
      }

      await auditService.recordAudit({
        actorId: user.id,
        action: 'asset.updated',
        entity: 'asset',
        entityId: updatedAsset.id,
        detail: {
          ownership_request_id: current.id,
          ownership_action: current.action,
          changes,
        },
        client,
      });
    }

    const reviewed = await ownershipRepository.reviewRequest(
      {
        id,
        status: decision.status,
        reviewer_id: user.id,
        review_note: decision.review_note,
      },
      client
    );

    await auditService.recordAudit({
      actorId: user.id,
      action: `ownership_request.${decision.status}`,
      entity: 'ownership_request',
      entityId: reviewed.id,
      detail: {
        asset_id: reviewed.asset_id,
        action: reviewed.action,
        requester_id: reviewed.requester_id,
        review_note: reviewed.review_note,
      },
      client,
    });

    return reviewed;
  });
}

module.exports = {
  listRequests,
  getRequestById,
  createRequest,
  reviewRequest,
};
