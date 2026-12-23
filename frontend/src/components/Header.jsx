import { useState } from "react";
import { Link } from "react-router-dom";
import { business } from "../config/business.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Header.css";

/**
 * Site header: logo + nav links. Below the "sm" breakpoint (defined in
 * Header.css), the nav collapses behind a hamburger button — this is the
 * standard "mobile-first, progressively enhanced" pattern: the nav links
 * always exist in the DOM, CSS just decides whether they're visible inline
 * or inside a toggled dropdown.
 */
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, loading, logout } = useAuth();

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Products", href: "#products" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a href="/" className="site-header__brand" aria-label={business.name}>
          <img src="/brand/logo-primary.svg" alt={business.name} height="40" />
        </a>

        <button
          type="button"
          className="site-header__toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="visually-hidden">Toggle menu</span>
          <span className="site-header__toggle-bar" />
          <span className="site-header__toggle-bar" />
          <span className="site-header__toggle-bar" />
        </button>

        <nav
          id="primary-nav"
          className={`site-header__nav ${menuOpen ? "site-header__nav--open" : ""}`}
        >
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </a>
          ))}

          {!loading && (
            <div className="site-header__auth" onClick={() => setMenuOpen(false)}>
              {user ? (
                <>
                  {!user.active && <Link to="/verify-account">Verify account</Link>}
                  <span className="site-header__greeting">Hi, {user.name.split(" ")[0]}</span>
                  <button type="button" className="site-header__logout" onClick={logout}>
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login">Log in</Link>
                  <Link to="/register">Register</Link>
                </>
              )}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
