import { useState } from "react";
import heroImg from "./assets/hero.png";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import "./App.css";
import Login from "./Pages/Login/Login";
import Signup from "./Pages/Signup/Signup";
import { Outlet } from "react-router-dom";
import Button from "./Components/Button/Button";

function App() {
  return (
    <div>
      {/* <Login /> */}
      {/* <Signup /> */}
      <Button />
      <Outlet />
    </div>
  );
}

export default App;
