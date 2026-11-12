import MyNavbar from "../../components/navbar/Navbar";
import Sidebar from "../../components/sidebar/Sidebar";
import {
  FaUsers,
  FaBox,
  FaShoppingCart,
  FaChartBar,
} from "react-icons/fa";
import MyNavbar from "../../components/navbar/Navbar";
import Sidebar from "./Sidebar/Sidebar";
import DashBoardRoutes from "../../routes/DashBoardRoutes";
const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
import React, { useState } from "react";
  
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
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <MyNavbar
        setSidebarOpen={setSidebarOpen}
      />

      {/* Sidebar + Main Content */}
      <div className="flex gap-4 min-h-[calc(100vh-4rem)]">

        {/* Sidebar */}
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Main Content */}
        <main className="
          min-w-0 flex-1
          md:p-6
          lg:ml-64
          sm:p-6
        ">

          {/* Dashboard Header */}
          {/* <div className="
            bg-white rounded-lg shadow-sm mt-8 p-3
            flex flex-wrap justify-between
            items-center gap-3
          ">
            <h2 className="text-xl font-bold text-gray-800">
              Dashboard
            </h2>

            <div className="flex items-center gap-3">
              <span className="text-gray-600">
                Welcome, Admin
              </span>

              <div className="
                w-10 h-10 rounded-full
                bg-blue-600 text-white
                flex items-center justify-center font-bold
              ">
                A
              </div>
            </div>
          </div> */}

          {/* Dashboard Cards */}
          {/* <div className="
            grid grid-cols-1 sm:grid-cols-2
            xl:grid-cols-4 gap-5 mt-6
          ">
            {dashboardCards.map((card) => (
              <div
                key={card.title}
                className="
                  bg-white p-5 rounded-xl
                  shadow-sm hover:shadow-lg
                  transition
                "
              >
                <div className="flex justify-between items-center">

                  <div>
                    <p className="text-gray-500 text-sm">
                      {card.title}
                    </p>

                    <h3 className="
                      text-2xl font-bold
                      text-gray-800 mt-2
                    ">
                      {card.count}
                    </h3>

                    <p className="text-gray-400 text-sm mt-2">
                      {card.description}
                    </p>
                  </div>

                  <div className={`
                    ${card.color}
                    text-white p-4 rounded-lg text-xl
                  `}>
                    {card.icon}
                  </div>

                </div>
              </div>
            ))}
          </div> */}

          {/* Dashboard Information */}
          {/* <div className="
            bg-white rounded-xl shadow-sm
            p-6 mt-6
          ">
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              Welcome to Admin Dashboard
            </h3>

            <p className="text-gray-500">
              Manage your users, products, orders and business
              activities from one place.
            </p>
          </div> */}
          <DashBoardRoutes />

        </main>
      </div>
    </div>
  );
};

export default Dashboard;
