import { User } from "../models/User.js";
import { Order } from "../models/Order.js";

/**
 * Admin view of the customer base. orderCount/totalSpent come from
 * aggregating Order, not a field kept on User — a customer's count and
 * spend only ever change by placing orders, so there's nothing to keep in
 * sync and no risk of it drifting out of date.
 */
export async function listCustomers() {
  const customers = await User.find({ role: "customer" })
    .select("name email mobile active createdAt")
    .sort({ createdAt: -1 })
    .lean();

  const stats = await Order.aggregate([
    { $group: { _id: "$user", orderCount: { $sum: 1 }, totalSpent: { $sum: "$total" } } },
  ]);
  const statsByUser = new Map(stats.map((entry) => [String(entry._id), entry]));

  return customers.map((customer) => {
    const entry = statsByUser.get(String(customer._id));
    return {
      ...customer,
      orderCount: entry?.orderCount ?? 0,
      totalSpent: entry?.totalSpent ?? 0,
    };
  });
}
