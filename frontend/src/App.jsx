import "./App.css";
import Login from "./Pages/Login/Login";
import Signup from "./Pages/Signup/Signup";
import { Outlet } from "react-router-dom";
import Button from "./Components/Button/Button";
import Navbar from "./Pages/DashBoard/Navbar";
import Dashboard from "./Pages/DashBoard/DashBoard";

function App() {
  return (
    <div>
      <Navbar />
      <Dashboard />
      <div>
        {/* <Outlet /> */}
      </div>
      
    </div>
  );
}

export default App;
