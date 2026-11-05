import { createBrowserRouter } from "react-router-dom";
import App from "../App.jsx"
import Login from "../Pages/Login/Login.jsx";
import Signup from "../Pages/Signup/Signup.jsx";
import ForgotPassword from "../Pages/ForgotPassword/ForgotPassword.jsx";
import Dashboard from "../Pages/DashBoard/DashBoard.jsx";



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
        element: <ForgotPassword/>,
      },
      {
        path:"dashboard",
        element:<Dashboard />
      }
    ],
  },
]);

export default router;