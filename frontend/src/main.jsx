
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import NotificationProvider from "./components/shared/Toast/NotificationProvider";


// CSS
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";

// Router
import router from "./routes";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <NotificationProvider>
            <RouterProvider router={router} />
        </NotificationProvider>
    </StrictMode>
);

