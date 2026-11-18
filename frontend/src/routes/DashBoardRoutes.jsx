
import { Route, Routes, Navigate } from "react-router-dom";
import Members from "../Pages/DashBoard/members/Members";
import Donations from "../Pages/DashBoard/donations/Donations"
import DashboardHome from "../Pages/DashBoard/DashboardHome";

const DashBoardRoutes = () => {
  return (
    <Routes>
       <Route index element={<DashboardHome />} />
      <Route path="members" element={<Members />} />
       <Route path="donations" element={<Donations />} />
         
    </Routes>
  );
};

export default DashBoardRoutes;
