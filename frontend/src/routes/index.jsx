
import {
  createBrowserRouter,
  Navigate,
  Outlet,
} from "react-router-dom";

import App from "../App.jsx";
import Login from "../Pages/Login/Login.jsx";
import Signup from "../Pages/Signup/Signup.jsx";
import ForgotPassword from "../Pages/ForgotPassword/ForgotPassword.jsx";
import Dashboard from "../Pages/DashBoard/DashBoard.jsx";

// Protected Route
const ProtectedRoute = () => {
  const isLoggedIn = sessionStorage.getItem("isLoggedIn");

  return isLoggedIn ? <Outlet /> : <Navigate to="/" replace />;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <Login />,
      },
      {
        path: "signup",
        element: <Signup />,
      },
      {
        path: "forgot-password",
        element: <ForgotPassword />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "dashboard",
            element: <Dashboard />,
          },
        ],
      },
    ],
  },
]);

export default router;
