import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";

/**
 * Phase 2 only has one route. Later phases add /products, /cart, /checkout,
 * /account, /admin, /delivery, etc. here — each still wrapped in <Layout>.
 */
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </Layout>
  );
}
