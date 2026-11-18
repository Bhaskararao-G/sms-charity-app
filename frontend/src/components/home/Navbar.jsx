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
    <nav className="fixed w-full bg-white shadow-md z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <img src="/sms-logo.png" alt="Charity Logo" className="h-10 w-auto" />
          <span className="text-2xl font-bold text-green-600">
            SPECIAL MESSAGE TO SOCIETY
          </span>
        </div>
        {/* Desktop Menu */}
        <ul className="hidden md:flex space-x-6">
          {menuItems.map((item, index) => (
            <li key={index}>
              <a href={item.link} className="hover:text-green-600">
                {item.name}
              </a>
            </li>
          ))}
        </ul>

        {/* Mobile Button */}
        <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
          ☰
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white px-6 pb-4">
          {menuItems.map((item, index) => (
            <a key={index} href={item.link} className="block py-2 border-b">
              {item.name}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
