
import { useState } from "react";
import { Link } from "react-router-dom";
import "./RegisterPage.css";

function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    console.log("Registration data:", formData);
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-brand">
          <Link to="/" className="register-logo">
            CodeRoom
          </Link>

          <h1>Create your account</h1>
          <p>Join CodeRoom and start coding together.</p>
        </div>

        <form className="register-form" onSubmit={handleSubmit}>
          <div className="register-group">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Your name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="register-group">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="register-group">
            <label htmlFor="password">Password</label>

            <div className="register-password">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="register-group">
            <label htmlFor="confirmPassword">Confirm password</label>

            <div className="register-password">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && <p className="register-error">{error}</p>}

          <button type="submit" className="register-submit">
            Create account <span>→</span>
          </button>
        </form>

        <p className="register-login-link">
          Already have an account?
          <Link to="/login"> Sign in</Link>
        </p>
      </div>

      <footer className="register-footer">
        © 2026 CodeRoom. Built for developers.
      </footer>
    </div>
  );
}

export default RegisterPage;
