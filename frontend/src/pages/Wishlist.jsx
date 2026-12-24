import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/format.js";
import "./Wishlist.css";

export default function Wishlist() {
  const { items, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (loading) return <div className="container wishlist-page"><p>Loading…</p></div>;

  if (items.length === 0) {
    return (
      <div className="container wishlist-page">
        <h1>Your Wishlist</h1>
        <p>You haven't saved anything yet.</p>
        <Link to="/products">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="container wishlist-page">
      <h1>Your Wishlist</h1>
      <div className="wishlist-page__grid">
        {items.map((product) => (
          <div className="wishlist-page__item" key={product._id}>
            <h3>
              <Link to={`/products/${product._id}`}>{product.title}</Link>
            </h3>
            <p className="wishlist-page__brand">{product.brand}</p>
            <p className="wishlist-page__price">
              {typeof product.sellingPrice === "number" ? formatPrice(product.sellingPrice) : "Contact us for price"}
            </p>
            <div className="wishlist-page__actions">
              <button
                type="button"
                disabled={typeof product.sellingPrice !== "number"}
                onClick={() => addToCart(product)}
              >
                Add to cart
              </button>
              <button type="button" className="wishlist-page__remove" onClick={() => removeFromWishlist(product._id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
