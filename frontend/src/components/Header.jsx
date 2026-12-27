import { useState } from "react";
import { Link } from "react-router-dom";
import { business } from "../config/business.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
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
  const { itemCount } = useCart();

  const navLinks = [
    { label: "Home", href: "/", isRoute: true },
    { label: "Products", href: "/products", isRoute: true },
    { label: "About", href: "#about", isRoute: false },
    { label: "Contact", href: "#contact", isRoute: false },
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
          {navLinks.map((link) =>
            link.isRoute ? (
              <Link key={link.href} to={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ) : (
              <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </a>
            )
          )}

          <Link to="/cart" className="site-header__cart" onClick={() => setMenuOpen(false)}>
            Cart{itemCount > 0 && <span className="site-header__cart-badge">{itemCount}</span>}
          </Link>

          {!loading && (
            <div className="site-header__auth" onClick={() => setMenuOpen(false)}>
              {user ? (
                <>
                  {!user.active && <Link to="/verify-account">Verify account</Link>}
                  <Link to="/wishlist">Wishlist</Link>
                  <Link to="/addresses">Addresses</Link>
                  <Link to="/orders">Orders</Link>
                  {user.role === "admin" && <Link to="/admin">Admin</Link>}
                  {user.role === "delivery" && <Link to="/delivery">My deliveries</Link>}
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
