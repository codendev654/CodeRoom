
import { Outlet } from "react-router-dom";

function RoomLayout() {
  return (
    <div>
      <header>

      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default RoomLayout;
