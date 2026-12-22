import { useEffect, useState } from "react";

/**
 * Placeholder homepage for Phase 1. No real design yet (that's Phase 2) — this
 * just proves the frontend is running and can talk to the backend.
 */
export default function Home() {
  const [apiStatus, setApiStatus] = useState("checking...");

  useEffect(() => {
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
    fetch(`${apiBaseUrl}/health`)
      .then((res) => res.json())
      .then((data) => setApiStatus(data.status === "ok" ? "connected" : "unexpected response"))
      .catch(() => setApiStatus("backend not reachable (is it running?)"));
  }, []);

  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 640, margin: "4rem auto", padding: "0 1rem" }}>
      <h1>Renuka Enterprises</h1>
      <p>Home inverters, batteries, solar inverters &amp; solar batteries — Nashik, Maharashtra.</p>
      <p style={{ color: "#666" }}>
        This is a Phase 1 placeholder page. Design, branding and the real catalogue
        arrive in later phases.
      </p>
      <p>
        Backend status: <strong>{apiStatus}</strong>
      </p>
    </main>
  );
}
