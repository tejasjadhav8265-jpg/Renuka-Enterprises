import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchAddressesRequest } from "../services/addressApi.js";
import { estimateDeliveryRequest } from "../services/deliveryApi.js";
import { formatPrice } from "../utils/format.js";
import "./DeliveryEstimate.css";

export default function DeliveryEstimate() {
  const { user, token } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [estimate, setEstimate] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetchAddressesRequest(token).then(({ addresses }) => {
      setAddresses(addresses);
      const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
      if (defaultAddress) setSelectedId(defaultAddress._id);
    });
  }, [token]);

  if (!user) {
    return (
      <p className="delivery-estimate delivery-estimate--prompt">
        <Link to="/login">Log in</Link> to estimate delivery to your address.
      </p>
    );
  }

  if (addresses.length === 0) {
    return (
      <p className="delivery-estimate delivery-estimate--prompt">
        <Link to="/addresses">Add an address</Link> to estimate delivery charges.
      </p>
    );
  }

  async function handleEstimate() {
    setLoading(true);
    setError("");
    setEstimate(null);
    try {
      const { estimate } = await estimateDeliveryRequest(selectedId, token);
      setEstimate(estimate);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="delivery-estimate">
      <h2>Delivery estimate</h2>
      <div className="delivery-estimate__row">
        <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
          {addresses.map((address) => (
            <option key={address._id} value={address._id}>
              {address.label} — {address.city}, {address.pincode}
            </option>
          ))}
        </select>
        <button type="button" onClick={handleEstimate} disabled={loading}>
          {loading ? "Calculating..." : "Estimate delivery"}
        </button>
      </div>

      {error && <p className="delivery-estimate__error">{error}</p>}

      {estimate && (
        <div className="delivery-estimate__result">
          {estimate.withinServiceArea ? (
            <>
              <p>
                {estimate.distanceKm} km away &middot; about {estimate.durationMinutes} min drive
              </p>
              <p className="delivery-estimate__fee">Delivery fee: {formatPrice(estimate.fee)}</p>
            </>
          ) : (
            <p className="delivery-estimate__outside">
              Sorry, this address is outside our delivery area ({estimate.distanceKm} km away).
            </p>
          )}
        </div>
      )}
    </div>
  );
}
