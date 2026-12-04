import { useState } from "react";
import { Nav, Offcanvas, Accordion } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaUsers,
  FaBox,
  FaShoppingCart,
  FaMoneyBillWave,
  FaCog,
  FaChevronDown,
  FaTags,
   FaTint,
} from "react-icons/fa";

const menuItems = [
  { name: "Dashboard", icon: <FaHome />, path: "/dashboard", end: true },
  { name: "Members", icon: <FaUsers />, path: "/dashboard/members" },
  { name: "Donations", icon: <FaBox />, path: "/dashboard/donations" },
   {
    name: "Blood Donations",
    icon: <FaTint />,
    path: "/dashboard/blood-donations",
  },
  { name: "Programs", icon: <FaShoppingCart />, path: "/dashboard/programs" },
  {
    name: "Expense Tracker",
    icon: <FaMoneyBillWave />,
    path: "/dashboard/expenses",
  },
];

const Sidebar = ({ isOpen, onClose }) => {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <Offcanvas
      id="dashboard-sidebar"
      aria-labelledby="dashboard-sidebar-title"
      className="dashboard-sidebar text-bg-dark"
      data-bs-theme="dark"
      responsive="md"
      show={isOpen}
      onHide={onClose}
    >
      <Offcanvas.Header closeButton className="dashboard-sidebar-header">
        <Offcanvas.Title as="h2" id="dashboard-sidebar-title">
          Admin
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body>
        <Nav
          as="nav"
          className="dashboard-sidebar-menu"
          aria-label="Dashboard navigation"
        >
          {menuItems.map(({ name, icon, path, end }) => (
            <Nav.Link
              key={name}
              as={NavLink}
              to={path}
              end={end}
              onClick={onClose}
              className="dashboard-sidebar-item"
            >
              <span className="dashboard-sidebar-icon" aria-hidden="true">
                {icon}
              </span>
              <span>{name}</span>
            </Nav.Link>
          ))}

          {/* Settings Dropdown */}
          <div className="dashboard-sidebar-settings">
            <button
              type="button"
              className="dashboard-sidebar-item settings-toggle"
              onClick={() => setSettingsOpen(!settingsOpen)}
            >
              <span className="dashboard-sidebar-icon">
                <FaCog />
              </span>
              <span>Settings</span>
              <span className="settings-arrow">
                <FaChevronDown />
              </span>
            </button>

            {settingsOpen && (
              <Nav.Link
                as={NavLink}
                to="/dashboard/expense-categories"
                onClick={onClose}
                className="dashboard-sidebar-item settings-submenu"
              >
                <span className="dashboard-sidebar-icon">
                  <FaTags />
                </span>
                <span>Expense Category</span>
              </Nav.Link>
            )}
          </div>
        </Nav>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default Sidebar;
