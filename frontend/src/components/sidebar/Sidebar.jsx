import { useState } from "react";
import { Nav, Offcanvas } from "react-bootstrap";
import { NavLink, useMatch } from "react-router-dom";
import {
  FaHome,
  FaUsers,
  FaBox,
  FaShoppingCart,
  FaMoneyBillWave,
  FaCog,
  FaChevronDown,
  FaChevronUp,
  FaTags,
  FaTint,
} from "react-icons/fa";

const menuItems = [
  { name: "Dashboard", icon: <FaHome />, path: "/dashboard", end: true },
  { name: "Members", icon: <FaUsers />, path: "/dashboard/members" },
  { name: "Donations", icon: <FaBox />, path: "/dashboard/donations" },
  { name: "Programs", icon: <FaShoppingCart />, path: "/dashboard/programs" },
  {
    name: "Blood Donations",
    icon: <FaTint />,
    path: "/dashboard/blood-donations",
  },
  {
    name: "Expense Tracker",
    icon: <FaMoneyBillWave />,
    path: "/dashboard/expenses",
  },
];

const expenseCategoriesPath = "/dashboard/expense-categories";

const Sidebar = ({ isOpen, onClose }) => {
  const expenseCategoriesMatch = useMatch(expenseCategoriesPath);
  const [settingsOpen, setSettingsOpen] = useState(Boolean(expenseCategoriesMatch));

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

          <Nav.Item>
            <Nav.Link
              as="button"
              type="button"
              className="dashboard-sidebar-item w-100 text-start"
              aria-expanded={settingsOpen}
              aria-controls="dashboard-sidebar-settings"
              onClick={() => setSettingsOpen((open) => !open)}
            >
              <span className="dashboard-sidebar-icon" aria-hidden="true">
                <FaCog />
              </span>
              <span>Settings</span>
              <span className="ms-auto" aria-hidden="true">
                {settingsOpen ? <FaChevronUp /> : <FaChevronDown />}
              </span>
            </Nav.Link>

            <div
              id="dashboard-sidebar-settings"
              className="ms-3 mt-2"
              hidden={!settingsOpen}
            >
              <Nav.Link
                as={NavLink}
                to={expenseCategoriesPath}
                onClick={onClose}
                className="dashboard-sidebar-item"
              >
                <span className="dashboard-sidebar-icon" aria-hidden="true">
                  <FaTags />
                </span>
                <span>Expense Category</span>
              </Nav.Link>
            </div>
          </Nav.Item>
        </Nav>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default Sidebar;
