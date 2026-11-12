import React from "react";
import { Link } from "react-router-dom";
import { Navbar, Nav, Container } from "react-bootstrap";
import {
  FaHandHoldingHeart,
  FaBell,
  FaUserCircle,
  FaBars,
} from "react-icons/fa";

const MyNavbar = ({ onMenuClick }) => {
  return (
    <Navbar
      bg="primary"
      variant="dark"
      fixed="top"
      expand="lg"
      className="shadow-sm"
    >
      <Container fluid className="px-3 px-md-4">
        <button
  type="button"
  onClick={onMenuClick}
  className="d-md-none btn btn-outline-light me-2"
  aria-label="Open sidebar"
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

        {/* Mobile Toggle */}
        <Navbar.Toggle aria-controls="charity-navbar" />

        <Navbar.Collapse id="charity-navbar">
          <Nav className="ms-auto align-items-end align-items-lg-center gap-lg-3">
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
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default MyNavbar;
