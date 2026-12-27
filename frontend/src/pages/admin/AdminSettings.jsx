import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { fetchSettingsRequest, updateSettingsRequest } from "../../services/adminApi.js";

export default function AdminSettings() {
  const { token } = useAuth();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetchSettingsRequest(token)
      .then(({ settings }) => setForm(settings))
      .catch((err) => setError(err.message));
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const { settings } = await updateSettingsRequest(
        {
          deliveryBaseFee: Number(form.deliveryBaseFee),
          deliveryPerKmFee: Number(form.deliveryPerKmFee),
          deliveryFreeKm: Number(form.deliveryFreeKm),
          deliveryMaxServiceKm: Number(form.deliveryMaxServiceKm),
        },
        token
      );
      setForm(settings);
      setSuccess("Delivery pricing updated — takes effect on the very next delivery estimate.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!form) return error ? <p className="admin-section__error">{error}</p> : <p>Loading…</p>;

  return (
    <section>
      {error && <p className="admin-section__error">{error}</p>}
      {success && <p className="admin-section__success">{success}</p>}

      <form className="admin-form" onSubmit={handleSubmit}>
        <label>
          Base delivery fee (₹)
          <input
            type="number"
            min="0"
            value={form.deliveryBaseFee}
            onChange={(e) => setForm({ ...form, deliveryBaseFee: e.target.value })}
            required
          />
        </label>
        <label>
          Per-km fee beyond the free radius (₹)
          <input
            type="number"
            min="0"
            value={form.deliveryPerKmFee}
            onChange={(e) => setForm({ ...form, deliveryPerKmFee: e.target.value })}
            required
          />
        </label>
        <label>
          Free delivery radius (km)
          <input
            type="number"
            min="0"
            value={form.deliveryFreeKm}
            onChange={(e) => setForm({ ...form, deliveryFreeKm: e.target.value })}
            required
          />
        </label>
        <label>
          Maximum service radius (km)
          <input
            type="number"
            min="0"
            value={form.deliveryMaxServiceKm}
            onChange={(e) => setForm({ ...form, deliveryMaxServiceKm: e.target.value })}
            required
          />
        </label>
        <button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save pricing"}
        </button>
      </form>
    </section>
  );
}
