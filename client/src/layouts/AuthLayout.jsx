
import { Outlet } from "react-router-dom";

function AuthLayout() {
  return (
    <div>
      <h2>CodeRoom Authentication</h2>

      <Outlet />
    </div>
  );
}

export default AuthLayout;
