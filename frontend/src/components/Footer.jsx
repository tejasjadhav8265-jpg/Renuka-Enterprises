import { business } from "../config/business.js";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="container site-footer__inner">
        <div>
          <img src="/brand/logo-primary-dark.svg" alt={business.name} height="40" />
          <p className="site-footer__address">
            {business.address.line1}, {business.address.city},{" "}
            {business.address.state} {business.address.pincode}, {business.address.country}
          </p>
        </div>

        <div>
          <h3>Contact</h3>
          <ul className="site-footer__list">
            {business.phones.map((phone) => (
              <li key={phone}>
                <a href={`tel:+91${phone}`}>+91 {phone}</a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3>Brands we carry</h3>
          <p className="site-footer__brands">{business.brandsCarried.join(" · ")}</p>
        </div>
      </div>

      <div className="site-footer__bottom">
        <p>
          © {new Date().getFullYear()} {business.name}. Serving {business.serviceArea}{" "}
          since {business.established}.
        </p>
      </div>
    </footer>
  );
}
