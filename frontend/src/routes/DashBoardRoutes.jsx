
import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Members from "../Pages/DashBoard/members/Members";


const DashBoardRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/members" replace />} />
      <Route path="/members" element={<Members />} />
         
    </Routes>
  );
};

export default DashBoardRoutes;
