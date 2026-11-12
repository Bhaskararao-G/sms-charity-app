import { useState } from "react";
import MyNavbar from "../../components/navbar/Navbar";
import Sidebar from "../../components/sidebar/Sidebar";
import DashBoardRoutes from "../../routes/DashBoardRoutes";
import "./DashBoard.css";

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dashboard-layout">
      <MyNavbar
        onMenuClick={() => setSidebarOpen((open) => !open)}
        sidebarOpen={sidebarOpen}
      />
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <main className="dashboard-main">
        <DashBoardRoutes />
      </main>
    </div>
  );
};

export default Dashboard;