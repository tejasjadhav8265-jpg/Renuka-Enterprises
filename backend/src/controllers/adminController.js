import * as businessSettingsService from "../services/businessSettingsService.js";
import { SettingsError } from "../services/businessSettingsService.js";
import * as customerService from "../services/customerService.js";
import * as auditLogService from "../services/auditLogService.js";
import { recordAuditLog } from "../services/auditLogService.js";

function handleAdminError(res, error) {
  if (error instanceof SettingsError) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: "Something went wrong. Please try again." });
}

export async function getSettingsHandler(req, res) {
  try {
    const settings = await businessSettingsService.getBusinessSettings();
    res.status(200).json({ settings });
  } catch (error) {
    handleAdminError(res, error);
  }
}

export async function updateSettingsHandler(req, res) {
  try {
    const before = await businessSettingsService.getBusinessSettings();
    const settings = await businessSettingsService.updateBusinessSettings(req.body || {});
    await recordAuditLog({
      actor: req.user.sub,
      action: "settings.updated",
      targetType: "BusinessSettings",
      targetId: settings._id,
      details: { before: before.toObject(), after: settings.toObject() },
    });
    res.status(200).json({ settings });
  } catch (error) {
    handleAdminError(res, error);
  }
}

export async function listCustomersHandler(req, res) {
  try {
    const customers = await customerService.listCustomers();
    res.status(200).json({ customers });
  } catch (error) {
    handleAdminError(res, error);
  }
}

export async function listAuditLogHandler(req, res) {
  try {
    const entries = await auditLogService.listAuditLog({ limit: Number(req.query.limit) || 50 });
    res.status(200).json({ entries });
  } catch (error) {
    handleAdminError(res, error);
  }
}
