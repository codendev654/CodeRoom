import { useState } from "react";
import CodeEditor from "../../features/editor/components/CodeEditor";
import "./RoomPage.css";

function RoomPage() {
  const [language, setLanguage] = useState("cpp");
  const [theme, setTheme] = useState("vs-dark");
  const [fontSize, setFontSize] = useState(14);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "vs-dark" ? "vs" : "vs-dark"));
  };

  const resetCode = () => {
    window.dispatchEvent(new Event("coderoom-reset"));
  };

  return (
    <div className="ide">
      <header className="ide-navbar">
        <div className="navbar-left">
          <div className="brand">
            <span>CodeRoom</span>
          </div>

          <div className="navbar-divider"></div>

          <span className="workspace-name">Code Editor</span>
        </div>

        <div className="navbar-right">
          <span className="connection-status">
            <span className="status-dot"></span>
            Ready
          </span>
        </div>
      </header>

      {/* EDITOR AREA */}
      <main className="ide-main">
        <div className="editor-tabs">
          <div className="editor-tab active-tab">
            <span className="file-icon">C</span>
            <span>
              main.
              {language === "cpp"
                ? "cpp"
                : language === "javascript"
                ? "js"
                : language === "python"
                ? "py"
                : "java"}
            </span>
          </div>

          <div className="editor-tab-actions">
            <button onClick={toggleTheme} title="Toggle theme">
              {theme === "vs-dark" ? "☀" : "☾"}
            </button>
          </div>
        </div>

        <div className="editor-controls">
          <div className="control-left">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Programming language"
            >
              <option value="cpp">C++</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
            </select>

            <button
              onClick={() =>
                setFontSize((size) => Math.max(10, size - 1))
              }
              title="Decrease font size"
            >
              A-
            </button>

            <span className="font-size-label">{fontSize}px</span>

            <button
              onClick={() =>
                setFontSize((size) => Math.min(30, size + 1))
              }
              title="Increase font size"
            >
              A+
            </button>
          </div>

          <div className="control-right">
            <button
              className="reset-control"
              onClick={resetCode}
            >
              ↻ Reset
            </button>
          </div>
        </div>

        <div className="monaco-container">
          <CodeEditor
            language={language}
            theme={theme}
            fontSize={fontSize}
          />
        </div>
      </main>
    </div>
  );
}

export default RoomPage;
