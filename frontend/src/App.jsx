import "./App.css";
import Login from "./Pages/Login/Login";
import Signup from "./Pages/Signup/Signup";
import { Outlet, Route, Routes } from "react-router-dom";
import DashBoard from "./Pages/DashBoard/DashBoard";
import MyNavbar from "./components/navbar/Navbar";



function App() {
  return (
    <div>
      {/* <MyNavbar /> */}
      <div>
        <Outlet />
      </div>
      <Routes>
        <Route path="/dashboard" element={<DashBoard />} />
      </Routes>
    </div>
  );
}

export default App;
