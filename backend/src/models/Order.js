import mongoose from "mongoose";

/**
 * A line item as it was at order time — a copy, not a live reference. If
 * Renuka Enterprises changes a product's price next week, every past order
 * must still show what the customer actually paid, so title/brand/price are
 * duplicated onto the order rather than looked up through `product` each
 * time it's displayed. `product` itself is kept only so the catalogue page
 * can still be linked to from order history.
 */
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    title: { type: String, required: true },
    brand: { type: String, required: true },
    sellingPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

// A copy of the Address document at order time, for the same reason as
// orderItemSchema above — if the customer edits or deletes that address
// later, this order must still show where it was actually delivered to.
const addressSnapshotSchema = new mongoose.Schema(
  {
    label: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    pincode: String,
    lat: Number,
    lng: Number,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [orderItemSchema], required: true },
    address: { type: addressSnapshotSchema, required: true },

    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    deliveryDistanceKm: { type: Number },
    total: { type: Number, required: true },

    paymentMethod: { type: String, enum: ["cod", "upi"], required: true },
    // "pending" covers both "COD, not yet collected" and "UPI order created,
    // payment not yet confirmed." The admin dashboard (Phase 9) marks a COD
    // order "paid" once the delivery person actually collects the cash.
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    // Phase 9's admin dashboard manages this lifecycle; Phase 10's delivery
    // dashboard will update "out_for_delivery"/"delivered" from the field.
    // No enforced state machine here — an admin can set any value, since
    // this is an internal tool used by the trusted business owner, not
    // customer self-service.
    orderStatus: {
      type: String,
      enum: ["placed", "confirmed", "out_for_delivery", "delivered", "cancelled"],
      default: "placed",
    },

    razorpay: {
      orderId: String,
      paymentId: String,
      signature: String,
    },

    otpVerifiedAt: { type: Date, required: true },

    // Phase 10: which delivery-staff account (role:"delivery") is handling
    // this order. null until an admin assigns it — most orders start
    // unassigned, assigned once the admin decides who's delivering it.
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    // Not every order needs an installation visit (some are battery/part
    // swaps a customer can do themselves), so this starts "not_scheduled"
    // and an admin only sets a date once installation is actually needed.
    installation: {
      status: {
        type: String,
        enum: ["not_scheduled", "scheduled", "completed"],
        default: "not_scheduled",
      },
      scheduledFor: { type: Date, default: null },
      notes: { type: String, trim: true, default: "" },
    },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ assignedTo: 1, createdAt: -1 });

export const Order = mongoose.model("Order", orderSchema);
