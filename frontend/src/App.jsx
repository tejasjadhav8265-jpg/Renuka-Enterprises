import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";

/**
 * Phase 1 only has one route. Later phases add /products, /cart, /checkout,
 * /account, /admin, /delivery, etc. here.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  );
}
