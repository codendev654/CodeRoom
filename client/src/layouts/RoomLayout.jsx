
import { Outlet } from "react-router-dom";

function RoomLayout() {
  return (
    <div>
      <header>
        <h2>CodeRoom Workspace</h2>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default RoomLayout;
