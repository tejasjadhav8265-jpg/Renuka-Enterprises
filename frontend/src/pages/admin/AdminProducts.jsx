import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  fetchAdminProductsRequest,
  createProductRequest,
  updateProductRequest,
  setProductPriceRequest,
  verifyProductRequest,
  markProductNeedsUpdateRequest,
} from "../../services/adminApi.js";
import { CATEGORY_LABELS, formatPrice } from "../../utils/format.js";

const emptyForm = { brand: "", category: "inverter", modelName: "", title: "", sellingPrice: "", stockQuantity: "" };

export default function AdminProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);
  // Keyed by product id — lets each row's price/stock input be edited
  // independently without touching the others' state.
  const [edits, setEdits] = useState({});

  function load() {
    fetchAdminProductsRequest(token)
      .then(({ products }) => setProducts(products))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    if (token) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function editValue(id, field, fallback) {
    return edits[id]?.[field] ?? fallback ?? "";
  }

  function setEdit(id, field, value) {
    setEdits((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreating(true);
    try {
      const input = {
        brand: form.brand.trim(),
        category: form.category,
        modelName: form.modelName.trim(),
        title: form.title.trim(),
      };
      if (form.sellingPrice) input.sellingPrice = Number(form.sellingPrice);
      if (form.stockQuantity) input.stockQuantity = Number(form.stockQuantity);
      await createProductRequest(input, token);
      setForm(emptyForm);
      setShowCreate(false);
      setSuccess("Product added.");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleSavePrice(product) {
    setError("");
    try {
      const value = Number(editValue(product._id, "sellingPrice", product.sellingPrice));
      await setProductPriceRequest(product._id, value, token);
      setSuccess(`Price updated for ${product.title}.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveStock(product) {
    setError("");
    try {
      const raw = editValue(product._id, "stockQuantity", product.stockQuantity);
      const value = raw === "" ? null : Number(raw);
      await updateProductRequest(product._id, { stockQuantity: value }, token);
      setSuccess(`Stock updated for ${product.title}.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleActive(product) {
    setError("");
    try {
      await updateProductRequest(product._id, { active: !product.active }, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleVerify(product) {
    setError("");
    try {
      await verifyProductRequest(product._id, "", token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleNeedsUpdate(product) {
    setError("");
    try {
      await markProductNeedsUpdateRequest(product._id, "", token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      {error && <p className="admin-section__error">{error}</p>}
      {success && <p className="admin-section__success">{success}</p>}

      <button type="button" className="admin-create-toggle" onClick={() => setShowCreate((v) => !v)}>
        {showCreate ? "Cancel" : "+ Add product"}
      </button>

      {showCreate && (
        <form className="admin-form" onSubmit={handleCreate}>
          <label>
            Brand
            <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} required />
          </label>
          <label>
            Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Model name
            <input
              value={form.modelName}
              onChange={(e) => setForm({ ...form, modelName: e.target.value })}
              required
            />
          </label>
          <label>
            Title
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </label>
          <label>
            Selling price (₹, optional)
            <input
              type="number"
              min="0"
              value={form.sellingPrice}
              onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
            />
          </label>
          <label>
            Stock quantity (optional — leave blank to not track stock)
            <input
              type="number"
              min="0"
              value={form.stockQuantity}
              onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
            />
          </label>
          <button type="submit" disabled={creating}>
            {creating ? "Adding…" : "Add product"}
          </button>
        </form>
      )}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price (₹)</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Active</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>
                  <strong>{product.title}</strong>
                  <br />
                  <span style={{ color: "var(--color-text-muted)" }}>{product.brand}</span>
                </td>
                <td>{CATEGORY_LABELS[product.category] || product.category}</td>
                <td>
                  <input
                    type="number"
                    min="0"
                    value={editValue(product._id, "sellingPrice", product.sellingPrice)}
                    onChange={(e) => setEdit(product._id, "sellingPrice", e.target.value)}
                  />
                  <button type="button" onClick={() => handleSavePrice(product)}>
                    Save
                  </button>
                  {product.sellingPrice != null && (
                    <div style={{ color: "var(--color-text-muted)" }}>{formatPrice(product.sellingPrice)}</div>
                  )}
                </td>
                <td>
                  <input
                    type="number"
                    min="0"
                    placeholder="untracked"
                    value={editValue(product._id, "stockQuantity", product.stockQuantity)}
                    onChange={(e) => setEdit(product._id, "stockQuantity", e.target.value)}
                  />
                  <button type="button" onClick={() => handleSaveStock(product)}>
                    Save
                  </button>
                </td>
                <td>
                  <span className={`admin-badge admin-badge--${product.verificationStatus}`}>
                    {product.verificationStatus.replace(/_/g, " ")}
                  </span>
                  <br />
                  {product.verificationStatus !== "verified" && (
                    <button type="button" onClick={() => handleVerify(product)}>
                      Mark verified
                    </button>
                  )}
                  {product.verificationStatus !== "needs_update" && (
                    <button type="button" onClick={() => handleNeedsUpdate(product)}>
                      Needs update
                    </button>
                  )}
                </td>
                <td>
                  <button type="button" onClick={() => handleToggleActive(product)}>
                    {product.active ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <p>No products yet.</p>}
      </div>
    </section>
  );
}
