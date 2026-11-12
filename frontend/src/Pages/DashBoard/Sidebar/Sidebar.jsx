import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  FaHome,
  FaUsers,
  FaBox,
  FaShoppingCart,
  FaChartBar,
  FaSignOutAlt,
  FaTimes,
} from "react-icons/fa";

import"./Sidebar.css"

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const navigate = useNavigate();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <FaHome />,
    },
    {
      name: "Members",
      path: "/dashboard/members",
      icon: <FaUsers />,
    },
   
    {
      name: "Products",
      path: "/dashboard/products",
      icon: <FaBox />,
    },
    {
      name: "Orders",
      path: "/dashboard/orders",
      icon: <FaShoppingCart />,
    },
    {
      name: "Reports",
      path: "/dashboard/reports",
      icon: <FaChartBar />,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("email");
    localStorage.removeItem("jwt");

    sessionStorage.removeItem("email");
    sessionStorage.removeItem("jwt");

    setSidebarOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}
      >
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <h2 className="sidebar-title">Charity Admin</h2>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="sidebar-close"
            aria-label="Close sidebar"
          >
            <FaTimes />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>

              <span className="sidebar-link-text">{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout Section */}
        <div className="sidebar-footer">
          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-logout"
          >
            <FaSignOutAlt className="sidebar-icon" />

            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
