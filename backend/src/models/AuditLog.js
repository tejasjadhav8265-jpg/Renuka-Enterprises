import mongoose from "mongoose";

/**
 * A record of who (an admin) changed what, when. Append-only from the app's
 * side — nothing in the codebase updates or deletes an entry once written.
 * "details" is deliberately a loose object, not a strict sub-schema: each
 * action logs whatever before/after shape makes sense for it (a price, a
 * status, a settings object), and this model doesn't need to know every
 * shape in advance.
 */
const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true },
    targetType: { type: String, required: true },
    targetId: { type: String, default: null },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
