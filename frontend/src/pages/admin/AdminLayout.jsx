import { NavLink, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import "./Admin.css";

/**
 * Guards every /admin/* route: this check runs client-side only, for UX
 * (hiding the dashboard from people who shouldn't see its nav at all). The
 * real security is server-side — every /api/admin/*, /products/admin*, and
 * /orders/admin* endpoint re-checks requireRole("admin") independently, so
 * nothing here is load-bearing for actual access control.
 */
export default function AdminLayout() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") {
    return (
      <div className="admin-page admin-page--denied">
        <h1>Admin dashboard</h1>
        <p>This area is for store administrators only.</p>
      </div>
    );
  }

  const tabs = [
    { to: "/admin/products", label: "Products" },
    { to: "/admin/orders", label: "Orders" },
    { to: "/admin/customers", label: "Customers" },
    { to: "/admin/settings", label: "Settings" },
    { to: "/admin/audit-log", label: "Audit log" },
    { to: "/admin/staff", label: "Staff" },
  ];

  return (
    <div className="admin-page">
      <h1>Admin dashboard</h1>
      <nav className="admin-tabs">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) => "admin-tabs__tab" + (isActive ? " admin-tabs__tab--active" : "")}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}
