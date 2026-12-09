
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import NotificationProvider from "./components/shared/Toast/NotificationProvider";
import GlobalLoaderProvider from "./components/shared/GlobalLoader/GlobalLoader";

// CSS
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";

// Router
import router from "./routes";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <NotificationProvider>
      <GlobalLoaderProvider>
        <RouterProvider router={router} />
      </GlobalLoaderProvider>
    </NotificationProvider>
  </StrictMode>
);
