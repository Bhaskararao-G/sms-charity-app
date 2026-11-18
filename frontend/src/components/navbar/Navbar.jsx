import { Link } from "react-router-dom";
import SButton from "../shared/Button/Button";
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
        <SButton
          type="button"
          onClick={onMenuClick}
          variant="outline-light"
          className="dashboard-menu-toggle"
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={sidebarOpen}
          aria-controls="dashboard-sidebar"
        >
          <FaBars />
        </SButton>
        {/* Brand */}
        <Navbar.Brand
          as={Link}
          to="/dashboard"
          className="d-flex align-items-center gap-2 fw-bold"
        >
          <FaHandHoldingHeart size={28} />
          <span>SMS Charity</span>
        </Navbar.Brand>

        <Nav className="ms-auto flex-row shrink-0">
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
