import { Nav, Offcanvas } from "react-bootstrap";
import SButton from "../../../components/shared/Button/Button";
import { NavLink, useNavigate } from "react-router-dom";

import {
  FaHome,
  FaUsers,
  FaBox,
  FaShoppingCart,
  FaChartBar,
  FaSignOutAlt,
} from "react-icons/fa";

import "./Sidebar.css";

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
    <Offcanvas
      show={sidebarOpen}
      onHide={() => setSidebarOpen(false)}
      responsive="lg"
      className="sidebar"
      data-bs-theme="dark"
      aria-labelledby="legacy-sidebar-title"
    >
      <Offcanvas.Header closeButton className="sidebar-header">
        <Offcanvas.Title as="h2" id="legacy-sidebar-title" className="sidebar-title">Charity Admin</Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body>
        {/* Navigation Menu */}
        <Nav as="nav" className="sidebar-nav flex-column" aria-label="Dashboard navigation">
          {menuItems.map((item) => (
            <Nav.Link
              as={NavLink}
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              onClick={() => setSidebarOpen(false)}
              className="sidebar-link"
            >
              <span className="sidebar-icon">{item.icon}</span>

              <span className="sidebar-link-text">{item.name}</span>
            </Nav.Link>
          ))}
        </Nav>

        {/* Logout Section */}
        <div className="sidebar-footer">
          <SButton variant="plain"
            type="button"
            onClick={handleLogout}
            className="sidebar-logout"
          >
            <FaSignOutAlt className="sidebar-icon" />

            <span>Logout</span>
          </SButton>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default Sidebar;
