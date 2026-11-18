import { useState } from "react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: "Home", link: "#home" },
    { name: "Impact", link: "#impact" },
    { name: "About", link: "#about" },
    { name: "Programs", link: "#programs" },
    { name: "Gallery", link: "#gallery" },
    { name: "Blog", link: "#blog" },
    { name: "Contact", link: "#contact" },
  ];

  return (
    <nav className="home-nav fixed top-0 w-full bg-white z-50" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center gap-3">
        <a href="#home" className="home-nav__brand flex items-center gap-2" onClick={() => setIsOpen(false)}>
          <img src="/sms-logo.png" alt="" className="h-10 w-auto shrink-0" />
          <span>
            SPECIAL MESSAGE TO SOCIETY
          </span>
        </a>
        {/* Desktop Menu */}
        <ul className="home-nav__links hidden lg:flex gap-5">
          {menuItems.map((item, index) => (
            <li key={index}>
              <a href={item.link}>
                {item.name}
              </a>
            </li>
          ))}
        </ul>

        {/* Mobile Button */}
        <button
          type="button"
          className="home-nav__toggle lg:hidden"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          aria-controls="home-mobile-nav"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span aria-hidden="true">☰</span>
        </button>
      </div>

      {/* Mobile Menu */}
      <div id="home-mobile-nav" hidden={!isOpen} className="lg:hidden bg-white px-6 pb-4">
        {menuItems.map((item, index) => (
          <a key={index} href={item.link} className="block py-2 border-b" onClick={() => setIsOpen(false)}>
            {item.name}
          </a>
        ))}
      </div>
    </nav>
  );
}
