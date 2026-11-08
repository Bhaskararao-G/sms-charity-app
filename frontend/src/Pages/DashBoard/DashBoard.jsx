
import React from "react";

import {
  FaHome,
  FaUsers,
  FaBox,
  FaShoppingCart,
  FaChartBar,
  FaCog,
} from "react-icons/fa";
import MyNavbar from "../../components/navbar/Navbar";



const Dashboard = () => {
  const menuItems = [
    { name: "Dashboard", icon: <FaHome /> },
    { name: "Users", icon: <FaUsers /> },
    { name: "Products", icon: <FaBox /> },
    { name: "Orders", icon: <FaShoppingCart /> },
    { name: "Analytics", icon: <FaChartBar /> },
    { name: "Settings", icon: <FaCog /> },
  ];

  const dashboardCards = [
    {
      title: "Total Users",
      count: "1,250",
      description: "Registered users",
      icon: <FaUsers />,
      color: "bg-blue-500",
    },
    {
      title: "Total Products",
      count: "850",
      description: "Available products",
      icon: <FaBox />,
      color: "bg-green-500",
    },
    {
      title: "Total Orders",
      count: "540",
      description: "Orders received",
      icon: <FaShoppingCart />,
      color: "bg-orange-500",
    },
    {
      title: "Total Revenue",
      count: "₹85,000",
      description: "Total earnings",
      icon: <FaChartBar />,
      color: "bg-purple-500",
    },
  ];

  return (
    <div>
    <div className="min-h-screen bg-gray-100 pt-14">
      <MyNavbar />

      <div className="flex min-h-[calc(100vh-4rem)]">

        {/* Sidebar */}
        <aside className="hidden md:block w-52 shrink-0 bg-gray-900 text-white p-3">

          <h2 className="text-base font-bold text-center mb-8">
            Admin
          </h2>

          <ul className="space-y-3 pl-0 list-none">

            {menuItems.map((item, index) => (
              <li
                key={item.name}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ${
                  index === 0
                    ? "bg-blue-600"
                    : "hover:bg-gray-700"
                }`}
              >
                <span className="text-lg">
                  {item.icon}
                </span>

                <span>{item.name}</span>
              </li>
            ))}

          </ul>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 md:p-6 overflow-x-hidden">

          {/* Dashboard Header */}
          <div className="bg-white rounded-lg shadow-sm p-4 flex flex-wrap justify-between items-center gap-3">

            <h2 className="text-xl font-bold text-gray-800">
              Dashboard
            </h2>

            <div className="flex items-center gap-3">

              <span className="text-gray-600">
                Welcome, Admin
              </span>

              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                A
              </div>

            </div>
          </div>

          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-6">

            {dashboardCards.map((card) => (
              <div
                key={card.title}
                className="bg-white p-5 rounded-xl shadow-sm hover:shadow-lg transition"
              >

                <div className="flex justify-between items-center">

                  <div>
                    <p className="text-gray-500 text-sm">
                      {card.title}
                    </p>

                    <h3 className="text-2xl font-bold text-gray-800 mt-2">
                      {card.count}
                    </h3>

                    <p className="text-gray-400 text-sm mt-2">
                      {card.description}
                    </p>
                  </div>

                  <div
                    className={`${card.color} text-white p-4 rounded-lg text-xl`}
                  >
                    {card.icon}
                  </div>

                </div>
              </div>
            ))}

          </div>

          {/* Dashboard Information */}
          <div className="bg-white rounded-xl shadow-sm p-6 mt-6">

            <h3 className="text-xl font-bold text-gray-800 mb-3">
              Welcome to Admin Dashboard
            </h3>

            <p className="text-gray-500">
              Manage your users, products, orders and business
              activities from one place.
            </p>

          </div>

        </main>
      </div>
    </div>
    </div>
  );
};

export default Dashboard;
