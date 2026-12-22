
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import AnimatedEditorDemo from "../components/AnimatedEditorDemo";

import "./HomePage.css";

function HomePage() {
  return (
    <div className="home-page">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="home-hero">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="status-dot"></span>
              A collaborative coding workspace
            </div>

            <h1>
              Code together.
              <br />
              <span>Build together.</span>
            </h1>

            <p>
              Write, execute, and collaborate on code in one workspace.
              Practice coding interviews and solve problems together
              with CodeRoom.
            </p>

            <div className="hero-actions">
              <Link to="/room/demo" className="hero-primary-btn">
                Open Code Editor <span>→</span>
              </Link>

              <a href="#features" className="hero-secondary-btn">
                Explore Features
              </a>
            </div>

            <div className="hero-note">
              <span>✓</span> Real-time coding workspace
              <span>✓</span> Multiple languages
            </div>
          </div>

          {/* Animated Editor Preview */}
          <div className="hero-editor-preview">
            <AnimatedEditorDemo />
          </div>
        </section>

        {/* Features Section */}
        <section className="home-features" id="features">
          <div className="features-heading">
            <span>WHY CODEROOM?</span>

            <h2>Everything in one workspace.</h2>

            <p>
              The tools you need to practice, collaborate, and
              improve your coding skills.
            </p>
          </div>

          <div className="features-grid">
            <article className="home-feature-card">
              <div className="feature-icon">⌨</div>
              <h3>Online Code Editor</h3>
              <p>
                Write code using a powerful editor with syntax
                highlighting and multiple language support.
              </p>
            </article>

            <article className="home-feature-card">
              <div className="feature-icon">▶</div>
              <h3>Code Execution</h3>
              <p>
                Execute your programs and view output directly
                inside your coding workspace.
              </p>
            </article>

            <article className="home-feature-card">
              <div className="feature-icon">⌘</div>
              <h3>Collaboration</h3>
              <p>
                Work with other developers in a shared coding
                environment.
              </p>
            </article>
          </div>
        </section>

        {/* Call To Action */}
        <section className="home-cta">
          <h2>Ready to start coding?</h2>

          <p>
            Open your workspace and start building something great.
          </p>

          <Link to="/room/demo" className="hero-primary-btn">
            Launch CodeRoom <span>→</span>
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="home-footer">
        <span>© 2026 CodeRoom</span>
        <span>Built for developers.</span>
      </footer>
    </div>
  );
}

export default HomePage;
