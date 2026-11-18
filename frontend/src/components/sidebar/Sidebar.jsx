
import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaUsers,
  FaBox,
  FaShoppingCart,
  FaChartBar,
  FaCog,
  FaTimes,
} from "react-icons/fa";

const Sidebar = ({ isOpen, onClose }) => {
  const menuItems = [
    { name: "Dashboard", icon: <FaHome />, path: "/dashboard", end: true },
    { name: "Members", icon: <FaUsers />, path: "/dashboard/members" },
    { name: "Donations", icon: <FaBox /> ,path:"/dashboard/donations"},
    { name: "Programs", icon: <FaShoppingCart /> },
    { name: "Reports", icon: <FaChartBar /> },
    { name: "Settings", icon: <FaCog /> },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <button
          type="button"
          className="dashboard-sidebar-overlay"
          onClick={onClose}
          aria-label="Close sidebar"
          tabIndex={-1}
        />
      )}

      <aside
        id="dashboard-sidebar"
        aria-label="Dashboard sidebar"
        className={`dashboard-sidebar ${isOpen ? "is-open" : ""}`}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >
        <div className="dashboard-sidebar-header">
          <h2>Admin</h2>

          <button
            type="button"
            onClick={onClose}
            className="dashboard-sidebar-close"
            aria-label="Close sidebar"
          >
            <FaTimes />
          </button>
        </div>

        <nav aria-label="Dashboard navigation">
        <ul className="dashboard-sidebar-menu">
          {menuItems.map((item) => (
            <li key={item.name}>
              {item.path ? (
                <NavLink
                  to={item.path}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `dashboard-sidebar-item ${isActive ? "is-active" : ""}`
                  }
                >
                  <span className="dashboard-sidebar-icon">{item.icon}</span>
                  <span>{item.name}</span>
                </NavLink>
              ) : (
                <span className="dashboard-sidebar-item">
                  <span className="dashboard-sidebar-icon">{item.icon}</span>
                  <span>{item.name}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;

