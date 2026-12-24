import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  fetchAddressesRequest,
  createAddressRequest,
  updateAddressRequest,
  deleteAddressRequest,
  setDefaultAddressRequest,
} from "../services/addressApi.js";
import "./Addresses.css";

const EMPTY_FORM = { label: "Home", line1: "", line2: "", city: "", state: "", pincode: "" };

function AddressForm({ initial, submitting, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial);

  function update(field) {
    return (event) => setForm((f) => ({ ...f, [field]: event.target.value }));
  }

  return (
    <form
      className="address-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(form);
      }}
    >
      <div className="address-form__row">
        <label>
          Label
          <input value={form.label} onChange={update("label")} placeholder="Home, Work, ..." />
        </label>
      </div>
      <div className="address-form__row">
        <label>
          Address line 1
          <input value={form.line1} onChange={update("line1")} required />
        </label>
      </div>
      <div className="address-form__row">
        <label>
          Address line 2 (optional)
          <input value={form.line2} onChange={update("line2")} />
        </label>
      </div>
      <div className="address-form__row address-form__row--split">
        <label>
          City
          <input value={form.city} onChange={update("city")} required />
        </label>
        <label>
          State
          <input value={form.state} onChange={update("state")} required />
        </label>
        <label>
          PIN code
          <input
            value={form.pincode}
            onChange={update("pincode")}
            required
            pattern="[1-9][0-9]{5}"
            title="6-digit Indian PIN code"
          />
        </label>
      </div>
      <div className="address-form__actions">
        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save address"}
        </button>
        {onCancel && (
          <button type="button" className="address-form__cancel" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default function Addresses() {
  const { user, token } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetchAddressesRequest(token)
      .then(({ addresses }) => setAddresses(addresses))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (!user) return <Navigate to="/login" replace />;

  async function handleAdd(input) {
    setSubmitting(true);
    setError("");
    try {
      const { address } = await createAddressRequest(input, token);
      setAddresses((prev) => [address, ...prev]);
      setAdding(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdate(id, input) {
    setSubmitting(true);
    setError("");
    try {
      const { address } = await updateAddressRequest(id, input, token);
      setAddresses((prev) => prev.map((a) => (a._id === id ? address : a)));
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Remove this address?")) return;
    try {
      await deleteAddressRequest(id, token);
      setAddresses((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSetDefault(id) {
    try {
      await setDefaultAddressRequest(id, token);
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a._id === id })));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container addresses-page">
      <h1>Your Addresses</h1>
      {error && <p className="addresses-page__error">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="addresses-page__list">
          {addresses.map((address) =>
            editingId === address._id ? (
              <div className="address-card" key={address._id}>
                <AddressForm
                  initial={{
                    label: address.label,
                    line1: address.line1,
                    line2: address.line2 || "",
                    city: address.city,
                    state: address.state,
                    pincode: address.pincode,
                  }}
                  submitting={submitting}
                  onSubmit={(input) => handleUpdate(address._id, input)}
                  onCancel={() => setEditingId(null)}
                />
              </div>
            ) : (
              <div className="address-card" key={address._id}>
                <div className="address-card__header">
                  <strong>{address.label}</strong>
                  {address.isDefault && <span className="address-card__badge">Default</span>}
                </div>
                <p>
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ""}
                </p>
                <p>
                  {address.city}, {address.state} {address.pincode}
                </p>
                {address.locationPrecision === "approximate" && (
                  <p className="address-card__approx">
                    Approximate location — your street/locality couldn't be found on the map, so
                    the delivery estimate for this address is based on your city and PIN code only.
                  </p>
                )}
                <div className="address-card__actions">
                  {!address.isDefault && (
                    <button type="button" onClick={() => handleSetDefault(address._id)}>
                      Set as default
                    </button>
                  )}
                  <button type="button" onClick={() => setEditingId(address._id)}>
                    Edit
                  </button>
                  <button type="button" className="address-card__remove" onClick={() => handleDelete(address._id)}>
                    Remove
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {adding ? (
        <div className="address-card">
          <AddressForm initial={EMPTY_FORM} submitting={submitting} onSubmit={handleAdd} onCancel={() => setAdding(false)} />
        </div>
      ) : (
        <button type="button" className="addresses-page__add" onClick={() => setAdding(true)}>
          + Add a new address
        </button>
      )}
    </div>
  );
}
