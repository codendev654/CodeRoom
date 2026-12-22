
import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span>CodeRoom</span>
      </Link>

      <div className="navbar-links">
        <Link to="/" className="navbar-link">
          Home
        </Link>

        <a href="#features" className="navbar-link">
          Features
        </a>
      </div>

      <div className="navbar-actions">
        <Link to="/room/demo" className="navbar-editor-btn">
          Open Editor
          <span>↗</span>
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
