import { sendEmail, sendSms } from "./notificationService.js";
import * as messages from "./events.js";

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

/**
 * Sends a built message to a user over whichever channels they actually
 * have — and never throws. Same reasoning as auditLogService.recordAuditLog:
 * this runs *after* the real action (an order was already placed, a status
 * already changed) has succeeded, so a notification provider being down
 * must never undo or block that action. Each channel is tried and caught
 * independently, so an email failure doesn't also skip the SMS.
 */
async function dispatch(user, built) {
  if (!user) return;
  if (user.email) {
    try {
      await sendEmail({ to: user.email, subject: built.emailSubject, text: built.emailText });
    } catch (error) {
      console.error("Notification email failed:", error.message);
    }
  }
  if (user.mobile && user.mobileVerified) {
    try {
      await sendSms({ to: user.mobile, message: built.smsText });
    } catch (error) {
      console.error("Notification SMS failed:", error.message);
    }
  }
}

export async function notifyOrderConfirmed(user, order) {
  await dispatch(user, messages.orderConfirmedMessage(order, FRONTEND_URL));
}

export async function notifyOrderStatusChanged(user, order) {
  await dispatch(user, messages.orderStatusChangedMessage(order, FRONTEND_URL));
}

export async function notifyInstallationScheduled(user, order) {
  await dispatch(user, messages.installationScheduledMessage(order, FRONTEND_URL));
}

export async function notifyStaffAccountCreated(staffUser, plainPassword) {
  await dispatch(staffUser, messages.staffAccountCreatedMessage(staffUser, plainPassword, FRONTEND_URL));
}

export async function notifyOrderAssigned(staffUser, order) {
  await dispatch(staffUser, messages.orderAssignedMessage(order, FRONTEND_URL));
}
