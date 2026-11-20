
import { Route, Routes, Navigate } from "react-router-dom";
import Members from "../Pages/DashBoard/members/Members";
import Donations from "../Pages/DashBoard/donations/Donations"
import DashboardHome from "../Pages/DashBoard/DashboardHome";
import Programs from "../Pages/DashBoard/programs/Programs";
import ProgramDetails from "../Pages/DashBoard/programs/ProgramDetails";

const DashBoardRoutes = () => {
  return (
    <Routes>
       <Route index element={<DashboardHome />} />
      <Route path="members" element={<Members />} />
       <Route path="donations" element={<Donations />} />
        <Route path="programs" element={<Programs />} /> 
        <Route path="programs/:programId" element={<ProgramDetails />} />
    </Routes>
  );
};

export default DashBoardRoutes;
