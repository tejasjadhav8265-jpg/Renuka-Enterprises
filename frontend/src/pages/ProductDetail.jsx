import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchProductRequest } from "../services/productApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { formatPrice, humanizeSpecKey, CATEGORY_LABELS } from "../utils/format.js";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, addToWishlist, removeFromWishlist } = useWishlist();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setStatus("loading");
    fetchProductRequest(id)
      .then(({ product: p }) => {
        setProduct(p);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [id]);

  if (status === "loading") return <div className="container product-detail"><p>Loading…</p></div>;
  if (status === "error" || !product) {
    return (
      <div className="container product-detail">
        <p>Product not found.</p>
        <Link to="/products">Back to all products</Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product._id);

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
    <div className="container product-detail">
      <Link to="/products" className="product-detail__back">
        ← Back to all products
      </Link>

      <span className="product-detail__category">{CATEGORY_LABELS[product.category]}</span>
      <h1>{product.title}</h1>
      <p className="product-detail__brand">{product.brand} · Model: {product.modelName}</p>

      <div className="product-detail__price">
        {typeof product.sellingPrice === "number" ? (
          formatPrice(product.sellingPrice)
        ) : (
          <span className="product-detail__price--unset">
            Price not set yet — contact us for a quote.
          </span>
        )}
      </div>

      <div className="product-detail__actions">
        <button type="button" onClick={handleAddToCart} disabled={typeof product.sellingPrice !== "number"}>
          {added ? "Added to cart ✓" : "Add to cart"}
        </button>
        <button type="button" className="product-detail__wishlist" onClick={handleWishlistToggle}>
          {wishlisted ? "♥ Saved to wishlist" : "♡ Save to wishlist"}
        </button>
      </div>

      <h2>Specifications</h2>
      <table className="product-detail__specs">
        <tbody>
          {Object.entries(product.specs || {}).map(([key, value]) => (
            <tr key={key}>
              <th>{humanizeSpecKey(key)}</th>
              <td>{String(value)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {product.referencePrice?.min && (
        <p className="product-detail__reference">
          Online reference price range (for context only, checked{" "}
          {new Date(product.referencePrice.checkedAt).toLocaleDateString("en-IN")}):{" "}
          {formatPrice(product.referencePrice.min)} – {formatPrice(product.referencePrice.max)}
        </p>
      )}
    </div>
  );
}
