import { Link } from "react-router-dom";
import { Navbar, Nav, Container } from "react-bootstrap";
import { FaHandHoldingHeart, FaBars } from "react-icons/fa";

const MyNavbar = ({ onMenuClick, sidebarOpen = false }) => {
  return (
    <Navbar
      bg="primary"
      variant="dark"
      fixed="top"
      className="dashboard-navbar shadow-sm"
    >
      <Container fluid className="px-3 px-md-4 gap-2 flex-nowrap">
        <button
          type="button"
          onClick={onMenuClick}
          className="dashboard-menu-toggle btn btn-outline-light"
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={sidebarOpen}
          aria-controls="dashboard-sidebar"
        >
          <FaBars />
        </button>
        {/* Brand */}
        <Navbar.Brand
          as={Link}
          to="/dashboard"
          className="d-flex align-items-center gap-2 fw-bold"
        >
          <FaHandHoldingHeart size={28} />
          <span>SMS Charity</span>
        </Navbar.Brand>

        <Nav className="ms-auto flex-row flex-shrink-0">
          <Nav.Link
            as={Link}
            to="/"
            onClick={() => {
              sessionStorage.removeItem("isLoggedIn");
            }}
          >
            Logout
          </Nav.Link>
        </Nav>
      </Container>
    </Navbar>
  );
};

export default MyNavbar;
