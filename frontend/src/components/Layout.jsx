import Header from "./Header.jsx";
import Footer from "./Footer.jsx";

/**
 * Shared page chrome. Every route (added from Phase 6 onward) gets wrapped
 * with this so the header/footer don't need repeating per-page.
 */
export default function Layout({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
