
import { createBrowserRouter } from "react-router-dom";

import HomePage from "../features/home/pages/HomePage";
import RoomPage from "../features/rooms/pages/RoomPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />
  },
  {
    path: "/room/:roomId",
    element: <RoomPage />
  },
  {
    path: "*",
    element: <h1>404 - Page Not Found</h1>
  }
]);

export default router;
