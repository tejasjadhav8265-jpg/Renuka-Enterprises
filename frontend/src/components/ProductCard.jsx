import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { formatPrice, humanizeSpecKey, CATEGORY_LABELS } from "../utils/format.js";
import "./ProductCard.css";

const SPEC_PREVIEW_COUNT = 3;

export default function ProductCard({ product, compareSelected, onToggleCompare, compareDisabled }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, addToWishlist, removeFromWishlist } = useWishlist();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  const wishlisted = isWishlisted(product._id);
  const specEntries = Object.entries(product.specs || {}).slice(0, SPEC_PREVIEW_COUNT);

  function handleAddToCart() {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  async function handleWishlistToggle() {
    if (!user) {
      navigate("/login");
      return;
    }
    if (wishlisted) {
      await removeFromWishlist(product._id);
    } else {
      await addToWishlist(product._id);
    }
  }

  return (
    <article className="product-card">
      <button
        type="button"
        className={`product-card__wishlist ${wishlisted ? "product-card__wishlist--active" : ""}`}
        onClick={handleWishlistToggle}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        {wishlisted ? "♥" : "♡"}
      </button>

      <span className="product-card__category">{CATEGORY_LABELS[product.category]}</span>
      <h3 className="product-card__title">
        <Link to={`/products/${product._id}`}>{product.title}</Link>
      </h3>
      <p className="product-card__brand">{product.brand}</p>

      <ul className="product-card__specs">
        {specEntries.map(([key, value]) => (
          <li key={key}>
            <span>{humanizeSpecKey(key)}</span>
            <span>{String(value)}</span>
          </li>
        ))}
      </ul>

      <div className="product-card__price">
        {typeof product.sellingPrice === "number" ? (
          formatPrice(product.sellingPrice)
        ) : (
          <span className="product-card__price--unset">Contact us for price</span>
        )}
      </div>

      <div className="product-card__actions">
        <button
          type="button"
          className="product-card__add"
          onClick={handleAddToCart}
          disabled={typeof product.sellingPrice !== "number"}
        >
          {added ? "Added ✓" : "Add to cart"}
        </button>
        <label className="product-card__compare">
          <input
            type="checkbox"
            checked={compareSelected}
            disabled={!compareSelected && compareDisabled}
            onChange={() => onToggleCompare(product)}
          />
          Compare
        </label>
      </div>
    </article>
  );
}
