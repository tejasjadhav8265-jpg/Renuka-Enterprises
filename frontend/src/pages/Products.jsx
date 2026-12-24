import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchProductsRequest } from "../services/productApi.js";
import ProductCard from "../components/ProductCard.jsx";
import { CATEGORY_LABELS } from "../utils/format.js";
import "./Products.css";

const MAX_COMPARE = 3;

export default function Products() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [compareIds, setCompareIds] = useState([]);
  const [compareCategory, setCompareCategory] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setStatus("loading");
    fetchProductsRequest({ category, brand })
      .then(({ products: list }) => {
        setProducts(list);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [category, brand]);

  const brands = useMemo(() => [...new Set(products.map((p) => p.brand))].sort(), [products]);

  function toggleCompare(product) {
    setCompareIds((current) => {
      const isSelected = current.includes(product._id);
      if (isSelected) {
        const next = current.filter((id) => id !== product._id);
        if (next.length === 0) setCompareCategory(null);
        return next;
      }
      if (current.length >= MAX_COMPARE) return current;
      setCompareCategory(product.category);
      return [...current, product._id];
    });
  }

  return (
    <div className="products-page">
      <div className="container">
        <h1>Our Products</h1>
        <p className="products-page__subtitle">
          Real inverters and batteries from the brands we carry — see each product's
          page for full specs.
        </p>

        <div className="products-page__filters">
          <label>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All</option>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Brand
            <select value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="">All</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
        </div>

        {compareIds.length > 0 && (
          <div className="products-page__compare-bar">
            <span>
              {compareIds.length} selected for comparison ({CATEGORY_LABELS[compareCategory]} only)
            </span>
            <button
              type="button"
              disabled={compareIds.length < 2}
              onClick={() => navigate(`/compare?ids=${compareIds.join(",")}`)}
            >
              Compare selected
            </button>
            <button type="button" className="products-page__compare-clear" onClick={() => { setCompareIds([]); setCompareCategory(null); }}>
              Clear
            </button>
          </div>
        )}

        {status === "loading" && <p>Loading products…</p>}
        {status === "error" && <p className="products-page__error">Could not load products. Is the backend running?</p>}
        {status === "ready" && products.length === 0 && <p>No products match these filters yet.</p>}

        {status === "ready" && products.length > 0 && (
          <div className="products-page__grid">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                compareSelected={compareIds.includes(product._id)}
                compareDisabled={
                  compareIds.length >= MAX_COMPARE ||
                  (compareCategory !== null && compareCategory !== product.category)
                }
                onToggleCompare={toggleCompare}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
