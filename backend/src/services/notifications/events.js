/**
 * Pure message-building functions for every notification event — each one
 * takes plain data (never a live Mongoose document with methods to call,
 * never a database/network call inside) and returns
 * { emailSubject, emailText, smsText }. Keeping these pure is what makes
 * them unit-testable with plain objects, the same split this project has
 * used since Phase 7/9 for fee math and settings validation: the *decision*
 * of what a message says is pure and tested; the *act* of sending it
 * (notifyEvents.js) is the untested, I/O part, verified live instead.
 *
 * A short order id (last 6 chars of the Mongo _id) is used throughout —
 * the same convention the admin/delivery dashboards already display orders
 * with, so a customer's SMS and the admin's order table always agree on
 * what "#6387f0" means.
 */

const BUSINESS_NAME = "Renuka Enterprises";

function shortOrderId(order) {
  return String(order._id).slice(-6);
}

function orderUrl(order, frontendUrl) {
  return `${frontendUrl}/orders/${order._id}`;
}

/**
 * Fires once per order, at the moment it's genuinely confirmed — right
 * after creation for COD (nothing left to wait on), or right after
 * verifyPayment succeeds for UPI (payment is the thing that makes it real).
 * Never at UPI creation time, when the order might still fail to pay.
 */
export function orderConfirmedMessage(order, frontendUrl) {
  const id = shortOrderId(order);
  const itemsLine = order.items.map((item) => `${item.title} x${item.quantity}`).join(", ");
  const paymentLine =
    order.paymentMethod === "cod"
      ? `Pay on delivery: ₹${order.total}`
      : `Payment received: ₹${order.total}`;

  return {
    emailSubject: `Order #${id} confirmed — ${BUSINESS_NAME}`,
    emailText:
      `Hi,\n\nYour order #${id} is confirmed.\n\n` +
      `Items: ${itemsLine}\n${paymentLine}\n\n` +
      `Track it here: ${orderUrl(order, frontendUrl)}\n\n` +
      `We'll notify you when it's out for delivery.\n\n— ${BUSINESS_NAME}`,
    smsText: `${BUSINESS_NAME}: Order #${id} confirmed. ${paymentLine}. Thank you!`,
  };
}

const STATUS_LABELS = {
  out_for_delivery: "out for delivery",
  delivered: "delivered",
};

/**
 * Only called for the two statuses a customer actually cares to hear
 * about mid-flight (see STATUS_LABELS) — "confirmed" already has its own
 * message above, and "cancelled" isn't wired up yet (see LEARNING_JOURNAL's
 * pending topics for this phase).
 */
export function orderStatusChangedMessage(order, frontendUrl) {
  const id = shortOrderId(order);
  const label = STATUS_LABELS[order.orderStatus];
  return {
    emailSubject: `Order #${id} is ${label} — ${BUSINESS_NAME}`,
    emailText:
      `Hi,\n\nYour order #${id} is now ${label}.\n\n` +
      `Track it here: ${orderUrl(order, frontendUrl)}\n\n— ${BUSINESS_NAME}`,
    smsText: `${BUSINESS_NAME}: Order #${id} is now ${label}.`,
  };
}

export function installationScheduledMessage(order, frontendUrl) {
  const id = shortOrderId(order);
  const when = new Date(order.installation.scheduledFor).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return {
    emailSubject: `Installation scheduled for order #${id} — ${BUSINESS_NAME}`,
    emailText:
      `Hi,\n\nInstallation for your order #${id} is scheduled for ${when}.\n\n` +
      `Please make sure someone is available at the delivery address at that time.\n\n` +
      `Details: ${orderUrl(order, frontendUrl)}\n\n— ${BUSINESS_NAME}`,
    smsText: `${BUSINESS_NAME}: Installation for order #${id} is scheduled for ${when}.`,
  };
}

/**
 * Sent to the delivery-staff account itself, not the customer — an admin
 * just created this login for them and, same as Phase 10's createDeliveryStaff
 * reasoning, is personally vouching for them, so handing over the password
 * by email (rather than making the admin read it aloud or screenshot it) is
 * reasonable here in a way it wouldn't be for a customer's own password.
 */
export function staffAccountCreatedMessage(staffUser, plainPassword, frontendUrl) {
  return {
    emailSubject: `Your ${BUSINESS_NAME} delivery account`,
    emailText:
      `Hi ${staffUser.name},\n\n` +
      `An account has been created for you to manage deliveries for ${BUSINESS_NAME}.\n\n` +
      `Log in at: ${frontendUrl}/login\n` +
      `Email: ${staffUser.email}\n` +
      `Password: ${plainPassword}\n\n` +
      `Please change this password after your first login.\n\n— ${BUSINESS_NAME}`,
    smsText: `${BUSINESS_NAME}: A delivery account was created for you. Check your email (${staffUser.email}) for login details.`,
  };
}

/** Sent to the delivery-staff account when an admin assigns them an order. */
export function orderAssignedMessage(order, frontendUrl) {
  const id = shortOrderId(order);
  return {
    emailSubject: `New delivery assigned: order #${id} — ${BUSINESS_NAME}`,
    emailText:
      `Hi,\n\nYou've been assigned a new delivery: order #${id}.\n\n` +
      `Delivery address: ${order.address.line1}, ${order.address.city}, ${order.address.pincode}\n\n` +
      `See it on your dashboard: ${frontendUrl}/delivery\n\n— ${BUSINESS_NAME}`,
    smsText: `${BUSINESS_NAME}: New delivery assigned — order #${id}. Check your dashboard.`,
  };
}
