import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { requestOtpRequest, verifyOtpRequest, updateMobileRequest } from "../services/authApi.js";
import "./Auth.css";
import "./VerifyAccount.css";

const RESEND_COOLDOWN_SECONDS = 60; // must match backend's OTP_RESEND_COOLDOWN_SECONDS default

function MobileNumberForm({ token, onSaved }) {
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await updateMobileRequest(mobile, token);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="verify-channel__form" onSubmit={handleSubmit}>
      <p>Your Google account didn't include a mobile number — add one to continue:</p>
      {error && <p className="auth-error">{error}</p>}
      <div className="auth-field">
        <input
          type="tel"
          placeholder="10-digit mobile number"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          pattern="[6-9][0-9]{9}"
          required
        />
      </div>
      <button className="auth-submit" type="submit" disabled={submitting}>
        {submitting ? "Saving..." : "Save mobile number"}
      </button>
    </form>
  );
}

function VerifyChannel({ channel, label, verified, identifier, token, onVerified }) {
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  async function handleSend() {
    setError("");
    setLoading(true);
    try {
      await requestOtpRequest(channel, token);
      setSent(true);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await verifyOtpRequest(channel, code, token);
      onVerified();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (verified) {
    return (
      <div className="verify-channel verify-channel--done">
        <span className="verify-channel__check">&#10003;</span>
        <div>
          <strong>{label} verified</strong>
          <p>{identifier}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="verify-channel">
      <strong>{label}</strong>
      <p className="verify-channel__identifier">{identifier}</p>
      {error && <p className="auth-error">{error}</p>}

      {!sent ? (
        <button className="auth-submit" type="button" onClick={handleSend} disabled={loading}>
          {loading ? "Sending..." : "Send verification code"}
        </button>
      ) : (
        <form className="verify-channel__form" onSubmit={handleVerify}>
          <div className="auth-field">
            <label>6-digit code</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              autoFocus
            />
          </div>
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify code"}
          </button>
          <button
            className="verify-channel__resend"
            type="button"
            onClick={handleSend}
            disabled={loading || cooldown > 0}
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function VerifyAccount() {
  const { user, token, refreshUser } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.active) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>You're all set</h1>
          <p className="auth-success">Your account is fully verified.</p>
          <Link to="/">Go to homepage</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card--wide">
        <h1>Verify your account</h1>
        <p className="auth-card__subtitle">
          For your security, we need to confirm both your email and mobile number before your
          account is fully active.
        </p>

        <VerifyChannel
          channel="email"
          label="Email"
          verified={user.emailVerified}
          identifier={user.email}
          token={token}
          onVerified={refreshUser}
        />

        {user.mobile ? (
          <VerifyChannel
            channel="mobile"
            label="Mobile"
            verified={user.mobileVerified}
            identifier={user.mobile}
            token={token}
            onVerified={refreshUser}
          />
        ) : (
          <div className="verify-channel">
            <strong>Mobile</strong>
            <MobileNumberForm token={token} onSaved={refreshUser} />
          </div>
        )}
      </div>
    </div>
  );
}
