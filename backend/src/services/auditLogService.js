import { AuditLog } from "../models/AuditLog.js";

/**
 * Fire-and-record: called from inside other admin actions (setSellingPrice,
 * updateOrderStatus, etc.) right after the real change succeeds. Never
 * throws into the caller — a logging failure shouldn't undo or block the
 * action it's describing, so errors are swallowed here and only printed.
 */
export async function recordAuditLog({ actor, action, targetType, targetId = null, details = {} }) {
  try {
    await AuditLog.create({ actor, action, targetType, targetId: targetId ? String(targetId) : null, details });
  } catch (error) {
    console.error("Failed to write audit log entry:", error.message);
  }
}

export async function listAuditLog({ limit = 50, before } = {}) {
  const filter = {};
  if (before) filter.createdAt = { $lt: before };
  return AuditLog.find(filter)
    .sort({ createdAt: -1 })
    .limit(Math.min(limit, 200))
    .populate("actor", "name email")
    .lean();
}
