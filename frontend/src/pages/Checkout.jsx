import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { fetchAddressesRequest } from "../services/addressApi.js";
import { estimateDeliveryRequest } from "../services/deliveryApi.js";
import { requestCheckoutOtpRequest } from "../services/checkoutApi.js";
import { createOrderRequest, verifyPaymentRequest } from "../services/orderApi.js";
import { loadRazorpayScript } from "../utils/loadRazorpay.js";
import { business } from "../config/business.js";
import { formatPrice } from "../utils/format.js";
import "./Checkout.css";

export default function Checkout() {
  const { user, token } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState("");
  const [estimate, setEstimate] = useState(null);
  const [estimateError, setEstimateError] = useState("");

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpMessage, setOtpMessage] = useState("");
  const [otpError, setOtpError] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState("");

  useEffect(() => {
    if (!token) return;
    fetchAddressesRequest(token).then(({ addresses }) => {
      setAddresses(addresses);
      const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
      if (defaultAddress) setAddressId(defaultAddress._id);
    });
  }, [token]);

  useEffect(() => {
    if (!addressId) return;
    setEstimate(null);
    setEstimateError("");
    estimateDeliveryRequest(addressId, token)
      .then(({ estimate }) => setEstimate(estimate))
      .catch((err) => setEstimateError(err.message));
  }, [addressId, token]);

  if (!user) return <Navigate to="/login" replace />;
  if (items.length === 0) return <Navigate to="/cart" replace />;

  if (!user.active) {
    return (
      <div className="container checkout-page">
        <h1>Checkout</h1>
        <p>
          Please <Link to="/verify-account">finish verifying your account</Link> before checking out.
        </p>
      </div>
    );
  }

  if (addresses.length > 0 && !addressId) {
    return (
      <div className="container checkout-page">
        <h1>Checkout</h1>
        <p>Loading your addresses…</p>
      </div>
    );
  }

  if (addresses.length === 0) {
    return (
      <div className="container checkout-page">
        <h1>Checkout</h1>
        <p>
          You need a saved delivery address first. <Link to="/addresses">Add one here</Link>.
        </p>
      </div>
    );
  }

  const deliveryFee = estimate?.withinServiceArea ? estimate.fee : null;
  const total = deliveryFee != null ? subtotal + deliveryFee : null;
  const canPlaceOrder = otpSent && otpCode.trim().length > 0 && deliveryFee != null && !placing;

  async function handleSendOtp() {
    setSendingOtp(true);
    setOtpError("");
    try {
      await requestCheckoutOtpRequest(token);
      setOtpSent(true);
      setOtpMessage(`A verification code was sent to your registered mobile number.`);
    } catch (err) {
      setOtpError(err.message);
    } finally {
      setSendingOtp(false);
    }
  }

  async function handlePlaceOrder() {
    setPlacing(true);
    setPlaceError("");
    try {
      const { order, razorpay } = await createOrderRequest(
        {
          addressId,
          paymentMethod,
          otpCode: otpCode.trim(),
          items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        },
        token
      );

      if (paymentMethod === "cod") {
        clearCart();
        navigate(`/orders/${order._id}`);
        return;
      }

      await loadRazorpayScript();
      const razorpayCheckout = new window.Razorpay({
        key: razorpay.keyId,
        amount: Math.round(razorpay.amountRupees * 100),
        currency: "INR",
        order_id: razorpay.orderId,
        name: business.name,
        description: "Order payment",
        handler: async (response) => {
          try {
            await verifyPaymentRequest(
              order._id,
              {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
              token
            );
            clearCart();
          } catch {
            // Payment went through at Razorpay but our verification failed —
            // the order page itself will show the real paymentStatus either way.
          }
          navigate(`/orders/${order._id}`);
        },
        modal: {
          ondismiss: () => {
            setPlacing(false);
            navigate(`/orders/${order._id}`);
          },
        },
      });
      razorpayCheckout.open();
    } catch (err) {
      setPlaceError(err.message);
      setPlacing(false);
    }
  }

  return (
    <div className="container checkout-page">
      <h1>Checkout</h1>

      <section className="checkout-page__section">
        <h2>1. Delivery address</h2>
        <select value={addressId} onChange={(e) => setAddressId(e.target.value)}>
          {addresses.map((address) => (
            <option key={address._id} value={address._id}>
              {address.label} — {address.line1}, {address.city}, {address.pincode}
            </option>
          ))}
        </select>
        {estimateError && <p className="checkout-page__error">{estimateError}</p>}
        {estimate && !estimate.withinServiceArea && (
          <p className="checkout-page__error">
            Sorry, this address is outside our delivery area ({estimate.distanceKm} km away).
          </p>
        )}
      </section>

      <section className="checkout-page__section">
        <h2>2. Order summary</h2>
        <ul className="checkout-page__items">
          {items.map((item) => (
            <li key={item.productId}>
              <span>
                {item.title} &times; {item.quantity}
              </span>
              <span>{formatPrice(item.sellingPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="checkout-page__totals">
          <div>
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div>
            <span>Delivery</span>
            <span>{deliveryFee != null ? formatPrice(deliveryFee) : "—"}</span>
          </div>
          <div className="checkout-page__grand-total">
            <span>Total</span>
            <span>{total != null ? formatPrice(total) : "—"}</span>
          </div>
        </div>
      </section>

      <section className="checkout-page__section">
        <h2>3. Verify it's you</h2>
        <p className="checkout-page__hint">
          For your security, we send a fresh verification code before every order — even if
          you're already logged in.
        </p>
        {!otpSent ? (
          <button type="button" onClick={handleSendOtp} disabled={sendingOtp}>
            {sendingOtp ? "Sending…" : "Send verification code"}
          </button>
        ) : (
          <>
            {otpMessage && <p className="checkout-page__hint">{otpMessage}</p>}
            <input
              type="text"
              inputMode="numeric"
              placeholder="6-digit code"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              maxLength={6}
            />
            <button type="button" onClick={handleSendOtp} disabled={sendingOtp}>
              Resend code
            </button>
          </>
        )}
        {otpError && <p className="checkout-page__error">{otpError}</p>}
      </section>

      <section className="checkout-page__section">
        <h2>4. Payment method</h2>
        <label className="checkout-page__radio">
          <input
            type="radio"
            name="paymentMethod"
            value="cod"
            checked={paymentMethod === "cod"}
            onChange={() => setPaymentMethod("cod")}
          />
          Cash on Delivery
        </label>
        <label className="checkout-page__radio">
          <input
            type="radio"
            name="paymentMethod"
            value="upi"
            checked={paymentMethod === "upi"}
            onChange={() => setPaymentMethod("upi")}
          />
          Pay by UPI
        </label>
      </section>

      {placeError && <p className="checkout-page__error">{placeError}</p>}

      <button
        type="button"
        className="checkout-page__place-order"
        onClick={handlePlaceOrder}
        disabled={!canPlaceOrder}
      >
        {placing
          ? "Processing…"
          : paymentMethod === "cod"
            ? "Place Order"
            : `Pay ${total != null ? formatPrice(total) : ""}`}
      </button>
    </div>
  );
}
