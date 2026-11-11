
import React from "react";
import {
  FaHome,
  FaUsers,
  FaBox,
  FaShoppingCart,
  FaChartBar,
  FaCog,
  FaTimes,
} from "react-icons/fa";

const Sidebar = ({ isOpen, onClose }) => {
  const menuItems = [
    { name: "Dashboard", icon: <FaHome /> },
    { name: "Members", icon: <FaUsers /> },
    { name: "Donations", icon: <FaBox /> },
    { name: "Events", icon: <FaShoppingCart /> },
    { name: "Reports", icon: <FaChartBar /> },
    { name: "Settings", icon: <FaCog /> },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed md:sticky top-14 left-0 z-50
          h-[calc(100vh-3.5rem)] w-56 shrink-0
          bg-gray-900 text-white p-3
          transform transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-base font-bold">Admin</h2>

          <button
            type="button"
            onClick={onClose}
            className="md:hidden text-white text-xl"
            aria-label="Close sidebar"
          >
            <FaTimes />
          </button>
        </div>

        <ul className="space-y-3 pl-0 list-none">
          {menuItems.map((item, index) => (
            <li
              key={item.name}
              onClick={onClose}
              className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ${
                index === 0 ? "bg-blue-600" : "hover:bg-gray-700"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.name}</span>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
};

export default Sidebar;

