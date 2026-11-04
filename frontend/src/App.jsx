import "./App.css";
import Login from "./Pages/Login/Login";
import Signup from "./Pages/Signup/Signup";
import { Outlet } from "react-router-dom";
import Button from "./Components/Button/Button";

function App() {
  return (
    <div>
      <Outlet />
    </div>
  );
}

export default App;
