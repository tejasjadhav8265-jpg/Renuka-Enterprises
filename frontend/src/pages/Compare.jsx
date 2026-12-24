import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { fetchProductRequest } from "../services/productApi.js";
import { formatPrice, humanizeSpecKey, CATEGORY_LABELS_PLURAL } from "../utils/format.js";
import "./Compare.css";

export default function Compare() {
  const [searchParams] = useSearchParams();
  const ids = (searchParams.get("ids") || "").split(",").filter(Boolean);
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (ids.length === 0) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    Promise.all(ids.map((id) => fetchProductRequest(id).then((r) => r.product)))
      .then((list) => {
        setProducts(list);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.get("ids")]);

  if (status === "loading") return <div className="container compare-page"><p>Loading…</p></div>;
  if (status === "error" || products.length === 0) {
    return (
      <div className="container compare-page">
        <p>Nothing to compare. Pick 2 or 3 products of the same category on the products page.</p>
        <Link to="/products">Back to all products</Link>
      </div>
    );
  }

  // Union of every spec key across the selected products, so a spec only
  // one of them has still gets its own row (shown as "—" for the others).
  const specKeys = [...new Set(products.flatMap((p) => Object.keys(p.specs || {})))];

  return (
    <div className="container compare-page">
      <Link to="/products" className="compare-page__back">
        ← Back to all products
      </Link>
      <h1>Compare {CATEGORY_LABELS_PLURAL[products[0].category]}</h1>

      <table className="compare-page__table">
        <thead>
          <tr>
            <th></th>
            {products.map((p) => (
              <th key={p._id}>
                <Link to={`/products/${p._id}`}>{p.title}</Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Price</th>
            {products.map((p) => (
              <td key={p._id}>
                {typeof p.sellingPrice === "number" ? formatPrice(p.sellingPrice) : "Contact us"}
              </td>
            ))}
          </tr>
          {specKeys.map((key) => (
            <tr key={key}>
              <th>{humanizeSpecKey(key)}</th>
              {products.map((p) => (
                <td key={p._id}>{p.specs?.[key] !== undefined ? String(p.specs[key]) : "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
