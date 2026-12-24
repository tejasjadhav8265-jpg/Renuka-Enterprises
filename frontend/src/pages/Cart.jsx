import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/format.js";
import DeliveryEstimate from "../components/DeliveryEstimate.jsx";
import "./Cart.css";

export default function Cart() {
  const { items, removeFromCart, updateQuantity, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="container cart-page">
        <h1>Your Cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/products">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <h1>Your Cart</h1>

      <table className="cart-page__table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Total</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.productId}>
              <td>
                <Link to={`/products/${item.productId}`}>{item.title}</Link>
                <div className="cart-page__brand">{item.brand}</div>
              </td>
              <td>{formatPrice(item.sellingPrice)}</td>
              <td>
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
                />
              </td>
              <td>{formatPrice(item.sellingPrice * item.quantity)}</td>
              <td>
                <button type="button" onClick={() => removeFromCart(item.productId)}>
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cart-page__summary">
        <span>Subtotal</span>
        <strong>{formatPrice(subtotal)}</strong>
      </div>
      <p className="cart-page__note">Installation pricing comes in a later phase.</p>

      <DeliveryEstimate />

      <Link to="/checkout" className="cart-page__checkout">
        Proceed to Checkout
      </Link>
    </div>
  );
}
