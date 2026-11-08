/*
import React from "react";
import { Link } from "react-router-dom";
import { Navbar, Nav, Container } from "react-bootstrap";

const MyNavbar = () => {
  return (
    <Navbar bg="primary" variant="dark" fixed="top" expand="md">
      <Container>
        
        <Navbar.Brand as={Link} to="/">
          MyWebsite
        </Navbar.Brand>

       
        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Nav.Link as={Link} to="/">Logout</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default MyNavbar;*/

import React from "react";
import { Link } from "react-router-dom";
import { Navbar, Nav, Container } from "react-bootstrap";
import { FaHandHoldingHeart, FaBell, FaUserCircle } from "react-icons/fa";

const MyNavbar = () => {
  return (
    <Navbar
      bg="primary"
      variant="dark"
      fixed="top"
      expand="lg"
      className="shadow-sm"
    >
      <Container fluid className="px-3 px-md-4">

        {/* Brand */}
        <Navbar.Brand as={Link} to="/dashboard" className="d-flex align-items-center gap-2 fw-bold">
          <FaHandHoldingHeart size={28} />
          <span>SMS Charity</span>
        </Navbar.Brand>

        {/* Mobile Toggle */}
        <Navbar.Toggle aria-controls="charity-navbar" />

        <Navbar.Collapse id="charity-navbar">
          <Nav className="ms-auto align-items-lg-center gap-lg-3">

            <Nav.Link href="#notifications">
              <FaBell className="me-2" />
              Notifications
            </Nav.Link>

            <Nav.Link href="#profile">
              <FaUserCircle className="me-2" />
              Admin
            </Nav.Link>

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

