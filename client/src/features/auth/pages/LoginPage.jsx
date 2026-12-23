
import { useState } from "react";
import { Link } from "react-router-dom";
import "./LoginPage.css";

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Login submitted:", { email, password });
  };

  return (
    <div className="login-page">
      <div className="login-container">

        <div className="login-brand">
          <Link to="/" className="login-logo">
            CodeRoom
          </Link>

          <h1>Welcome back</h1>
          <p>Sign in to continue to your workspace.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <div className="password-label">
              <label htmlFor="password">Password</label>
              <a href="#forgot-password">Forgot password?</a>
            </div>

            <div className="password-input">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          <button type="submit" className="login-submit">
            Sign in
            <span>→</span>
          </button>
        </form>

        <div className="login-divider">
          <span>OR CONTINUE WITH</span>
        </div>

        <div className="social-login">
          <button type="button">GitHub</button>
          <button type="button">Google</button>
        </div>

        <p className="register-link">
          Don't have an account?
          <Link to="/register"> Create account</Link>
        </p>

      </div>

      <footer className="login-footer">
        © 2026 CodeRoom. Built for developers.
      </footer>
    </div>
  );
}

export default LoginPage;
