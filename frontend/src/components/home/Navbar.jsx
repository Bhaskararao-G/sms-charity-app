import { useState } from "react";
import { Nav, Navbar as BootstrapNavbar } from "react-bootstrap";

const menuItems = [
  { name: "Home", link: "#home" },
  { name: "Impact", link: "#impact" },
  { name: "About", link: "#about" },
  { name: "Programs", link: "#programs" },
  { name: "Gallery", link: "#gallery" },
  { name: "Blog", link: "#blog" },
  { name: "Contact", link: "#contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <BootstrapNavbar
      expand="lg"
      fixed="top"
      expanded={isOpen}
      onToggle={setIsOpen}
      collapseOnSelect
      className="home-nav bg-white"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-1 flex flex-wrap justify-between items-center gap-3">
        <BootstrapNavbar.Brand href="#home" className="home-nav__brand flex items-center gap-2" onClick={() => setIsOpen(false)}>
          <img src="/sms-logo.png" alt="" className="h-10 w-auto shrink-0" />
          <span>SPECIAL MESSAGE TO SOCIETY</span>
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle
          aria-controls="home-mobile-nav"
          label={isOpen ? "Close navigation" : "Open navigation"}
          className="home-nav__toggle"
        />
        <BootstrapNavbar.Collapse id="home-mobile-nav" className="justify-content-end">
          <Nav className="home-nav__links" activeKey={null}>
            {menuItems.map(({ name, link }) => (
              <Nav.Link key={link} href={link} onClick={() => setIsOpen(false)}>{name}</Nav.Link>
            ))}
          </Nav>
        </BootstrapNavbar.Collapse>
      </div>
    </BootstrapNavbar>
  );
}
