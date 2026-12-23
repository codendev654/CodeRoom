
import { createBrowserRouter } from "react-router-dom";

import HomePage from "../features/home/pages/HomePage";
import RoomPage from "../features/rooms/pages/RoomPage";
import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import DashboardPage from "../features/dashboard/pages/DashboardPage";


const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />
  },
  {
    path: "/register",
    element: <RegisterPage />
  },
  {
    path: "/login",
    element: <LoginPage />
  },
  {
    path: "/room/:roomId",
    element: <RoomPage />
  },
  {
    path: "/dashboard",
    element: <DashboardPage />
  },
  {
    path: "*",
    element: <h1>404 - Page Not Found</h1>
  }
]);

export default router;
