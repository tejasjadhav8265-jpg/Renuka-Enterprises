import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

const GSI_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

function loadGsiScript() {
  if (document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`)) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Failed to load Google Sign-In script."));
    document.head.appendChild(script);
  });
}

/**
 * Renders Google's own "Sign in with Google" button via Google Identity
 * Services. The button itself hands us a signed ID token (`credential`) —
 * we never see or handle the user's Google password, just that token,
 * which the backend independently verifies with Google before trusting it.
 */
export default function GoogleSignInButton({ onSuccess }) {
  const buttonRef = useRef(null);
  const { loginWithGoogle } = useAuth();
  const [error, setError] = useState("");
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    function render() {
      if (cancelled || !window.google || !buttonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          try {
            const user = await loginWithGoogle(response.credential);
            onSuccess?.(user);
          } catch (err) {
            setError(err.message);
          }
        },
      });
      buttonRef.current.innerHTML = ""; // clear a stale render from a previous mount
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        width: 360,
      });
    }

    loadGsiScript()
      .then(() => {
        // Navigating here via client-side routing (no full page load) can
        // leave the container not quite laid out yet when this fires —
        // deferring one tick gives the browser a moment to finish
        // attaching/painting the DOM node first, which a full page
        // reload otherwise does "for free" by the time scripts run.
        setTimeout(render, 0);
      })
      .catch((err) => setError(err.message));

    return () => {
      cancelled = true;
    };
  }, [clientId, loginWithGoogle, onSuccess]);

  if (!clientId) {
    return (
      <div className="google-signin-placeholder">
        Google Sign-In isn't configured yet — set VITE_GOOGLE_CLIENT_ID in
        frontend/.env (see docs/GOOGLE_OAUTH_SETUP.md).
      </div>
    );
  }

  return (
    <div>
      <div className="google-signin-slot" ref={buttonRef} />
      {error && <p className="auth-error">{error}</p>}
    </div>
  );
}
