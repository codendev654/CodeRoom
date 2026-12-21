
import { Outlet } from "react-router-dom";

function MainLayout() {
  return (
    <div>
      <header>
        <h2>CodeRoom</h2>
      </header>

      <main>
        <Outlet />
      </main>

      <footer>
        <p>CodeRoom © 2026</p>
      </footer>
    </div>
  );
}

export default MainLayout;
