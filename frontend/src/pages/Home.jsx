import { useEffect, useState } from "react";
import { business } from "../config/business.js";
import "./Home.css";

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
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__text">
            <h1>Reliable power for your home, since {business.established}.</h1>
            <p>{business.tagline} — serving {business.serviceArea}.</p>
            <a className="hero__cta" href="#about">
              Learn more
            </a>
            <p className="hero__status">
              Backend status: <strong>{apiStatus}</strong>
            </p>
          </div>
        </div>
      </section>

      <section className="brands">
        <div className="container">
          <p className="brands__label">Trusted brands we carry</p>
          <ul className="brands__list">
            {business.brandsCarried.map((brand) => (
              <li key={brand}>{brand}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="about" id="about">
        <div className="container about__inner">
          <img
            className="about__photo"
            src={business.owner.photo}
            alt={`${business.owner.name}, ${business.owner.title} of ${business.name}`}
          />
          <div>
            <h2>{business.owner.name}</h2>
            <p className="about__title">{business.owner.title}</p>
            <p>{business.owner.bio}</p>
          </div>
        </div>
      </section>

      <section className="notice">
        <div className="container">
          <p>
            This is a Phase 2 placeholder page — branding and layout only.
            Product browsing, cart and checkout arrive in later phases.
          </p>
        </div>
      </section>
    </>
  );
}
