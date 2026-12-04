
import { Route, Routes } from "react-router-dom";
import Members from "../Pages/DashBoard/members/Members";
import Donations from "../Pages/DashBoard/donations/Donations"
import DashboardHome from "../Pages/DashBoard/DashboardHome";
import Programs from "../Pages/DashBoard/programs/Programs";
import ProgramDetails from "../Pages/DashBoard/programs/ProgramDetails";
import ProgramSetup from "../Pages/DashBoard/programs/ProgramSetup";
import ExpenseCategories from "../Pages/DashBoard/expenses/ExpenseCategories";
import ExpenseTracker from "../Pages/DashBoard/expenses/ExpenseTracker";
import BloodDonations from "../Pages/DashBoard/bloodDonations/BloodDonations";

const DashBoardRoutes = () => {
  return (
    <Routes>
       <Route index element={<DashboardHome />} />
      <Route path="members" element={<Members />} />
       <Route path="donations" element={<Donations />} />
       <Route path="blood-donations" element={<BloodDonations />} />
        <Route path="programs" element={<Programs />} /> 
        <Route path="programs/new" element={<ProgramSetup />} />
        <Route path="programs/:programId/edit" element={<ProgramSetup />} />
        <Route path="programs/:programId" element={<ProgramDetails />} />
        <Route path="expenses" element={<ExpenseTracker />} />
        <Route path="expense-categories" element={<ExpenseCategories />} />
    </Routes>
  );
};

export default DashBoardRoutes;
