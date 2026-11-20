import { Nav, Offcanvas } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import { FaHome, FaUsers, FaBox, FaShoppingCart, FaChartBar, FaCog } from "react-icons/fa";

const menuItems = [
  { name: "Dashboard", icon: <FaHome />, path: "/dashboard", end: true },
  { name: "Members", icon: <FaUsers />, path: "/dashboard/members" },
  { name: "Donations", icon: <FaBox />, path: "/dashboard/donations" },
 { name: "Programs", icon: <FaShoppingCart />, path: "/dashboard/programs" },
  { name: "Reports", icon: <FaChartBar /> },
  { name: "Settings", icon: <FaCog /> },
];

const Sidebar = ({ isOpen, onClose }) => (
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
      <Offcanvas.Title as="h2" id="dashboard-sidebar-title">Admin</Offcanvas.Title>
    </Offcanvas.Header>

    <Offcanvas.Body>
      <Nav as="nav" className="dashboard-sidebar-menu" aria-label="Dashboard navigation">
        {menuItems.map(({ name, icon, path, end }) => (
          <Nav.Link
            key={name}
            as={path ? NavLink : "span"}
            to={path}
            end={end}
            disabled={!path}
            onClick={path ? onClose : undefined}
            className="dashboard-sidebar-item"
          >
            <span className="dashboard-sidebar-icon" aria-hidden="true">{icon}</span>
            <span>{name}</span>
          </Nav.Link>
        ))}
      </Nav>
    </Offcanvas.Body>
  </Offcanvas>
);

export default Sidebar;
