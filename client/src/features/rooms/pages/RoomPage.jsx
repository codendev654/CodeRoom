
import { useState } from "react";
import Editor from "@monaco-editor/react";
import "./RoomPage.css";
import { useCollaborativeEditor } from "../hooks/useCollaborativeEditor";

const initialCode = {
  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, CodeRoom!";
    return 0;
}`,
  javascript: `console.log("Hello, CodeRoom!");`,
  python: `print("Hello, CodeRoom!")`,
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, CodeRoom!");
    }
}`
};

const fileExtensions = {
  cpp: "cpp",
  javascript: "js",
  python: "py",
  java: "java"
};

function UserAvatar({ user }) {
  return (
    <div
      className="online-user-avatar"
      style={{ backgroundColor: user.color }}
      title={user.name}
    >
      {user.avatar ? (
        <img src={user.avatar} alt={user.name} />
      ) : (
        user.name.charAt(0).toUpperCase()
      )}
    </div>
  );
}

function RoomPage() {
  const [language, setLanguage] = useState("cpp");
  const [theme, setTheme] = useState("vs-dark");
  const [editorInstance, setEditorInstance] = useState(null);

  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const [activePanel, setActivePanel] = useState("OUTPUT");
  const [isRunning, setIsRunning] = useState(false);

  const roomId = window.location.pathname.split("/").pop();
  const fileName = `main.${fileExtensions[language]}`;

  const {
    code,
    connectionStatus,
    isSynced,
    onlineUsers,
    remotePointers
  } = useCollaborativeEditor({
    editor: editorInstance,
    roomId,
    language,
    initialCode: initialCode[language]
  });

  const handleLanguageChange = (value) => {
    setLanguage(value);
    setOutput("");
    setError("");
  };

  const handleRun = async () => {
    if (isRunning) return;

    setIsRunning(true);
    setActivePanel("OUTPUT");
    setOutput("Running your code...");
    setError("");

    try {
      const response = await fetch(
        "http://localhost:4000/api/v1/execute",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            language,
            code,
            input
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Code execution failed"
        );
      }

      const data = result.data ?? result;

      setOutput(data.output ?? data.stdout ?? "");
      setError(data.error ?? data.stderr ?? "");

    } catch (err) {
      setOutput("");
      setError(err.message || "Unable to execute code");
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="ide">

      {/* NAVBAR */}
      <header className="ide-header">

        <div className="ide-brand">
          <span>CodeRoom</span>
        </div>

        <div className="ide-room-name">
          <span>Room / {roomId}</span>

          <div className="online-users">

            <div className="online-users-avatars">
              {onlineUsers.map((user) => (
                <UserAvatar
                  key={user.clientId}
                  user={user}
                />
              ))}
            </div>

            <div className="online-users-info">
              <span className="online-indicator" />
              <span>{onlineUsers.length} online</span>
            </div>

            <div className="online-users-tooltip">
              {onlineUsers.map((user) => (
                <div
                  className="online-user-profile"
                  key={user.clientId}
                >
                  <UserAvatar user={user} />

                  <div className="online-user-details">
                    <span>{user.name}</span>
                    <small>
                      {user.isCurrentUser ? "You" : "Online"}
                    </small>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>

        <div className="ide-header-actions">

          <select
            value={language}
            onChange={(e) =>
              handleLanguageChange(e.target.value)
            }
          >
            <option value="cpp">C++</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
          </select>

          <button
            className="theme-button"
            onClick={() =>
              setTheme(
                theme === "vs-dark" ? "light" : "vs-dark"
              )
            }
          >
            {theme === "vs-dark" ? "Light" : "Dark"}
          </button>

          <button
            className="run-button"
            onClick={handleRun}
            disabled={isRunning}
          >
            {isRunning ? "Running..." : "▶ Run"}
          </button>

        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="ide-body">

        <aside className="activity-bar">
          <button className="activity-active" title="Explorer">
            ▤
          </button>
          <button title="Search">⌕</button>
          <button title="Source Control">⑂</button>
          <button title="Settings">⚙</button>
        </aside>

        <aside className="explorer">

          <div className="explorer-heading">
            EXPLORER
          </div>

          <div className="explorer-section">

            <div className="explorer-folder">
              ⌄ CODE ROOM
            </div>

            <div className="file-item active">
              <span>📄</span>
              <span>{fileName}</span>
            </div>

          </div>
        </aside>

        <main className="ide-main">

          <div className="editor-tab">

            <div className="editor-tab-name">
              <span>📄</span>
              <span>{fileName}</span>
            </div>

            <span className="tab-close">×</span>

          </div>

          <div className="editor-container">

            <Editor
              height="100%"
              language={language}
              theme={theme}
              defaultValue=""
              onMount={(editor) => setEditorInstance(editor)}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                automaticLayout: true,
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                padding: { top: 16 },
                fontFamily: "JetBrains Mono, Consolas, monospace",
                tabSize: 4,
                wordWrap: "on",
                cursorBlinking: "smooth",
                smoothScrolling: true,
                renderLineHighlight: "all",
                folding: true,
                bracketPairColorization: {
                  enabled: true
                }
              }}
            />

            {/* REMOTE MOUSE POINTERS */}
            <div className="remote-pointer-layer">
              {remotePointers.map((pointer) => (
                <div
                  key={pointer.clientId}
                  className="remote-pointer"
                  style={{
                    left: `${pointer.x * 100}%`,
                    top: `${pointer.y * 100}%`,
                    "--pointer-color": pointer.color
                  }}
                >
                  <svg
                    className="remote-pointer-icon"
                    width="20"
                    height="24"
                    viewBox="0 0 20 24"
                    fill="none"
                  >
                    <path
                      d="M2 1L17 14L10 15L7 22L2 1Z"
                      fill={pointer.color}
                      stroke="#ffffff"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <span className="remote-pointer-label">
                    {pointer.name}
                  </span>
                </div>
              ))}
            </div>

          </div>

          {/* BOTTOM PANEL */}
          <section className="bottom-panel">

            <div className="panel-tabs">
              {["PROBLEMS", "OUTPUT", "INPUT"].map(
                (panel) => (
                  <button
                    key={panel}
                    className={
                      activePanel === panel ? "selected" : ""
                    }
                    onClick={() => setActivePanel(panel)}
                  >
                    {panel}
                  </button>
                )
              )}
            </div>

            <div className="panel-content">

              {activePanel === "OUTPUT" && (
                <>
                  {!output && !error && (
                    <span className="empty-output">
                      Output will appear here after execution.
                    </span>
                  )}

                  {output && <pre>{output}</pre>}

                  {error && (
                    <pre className="execution-error">
                      {error}
                    </pre>
                  )}
                </>
              )}

              {activePanel === "INPUT" && (
                <textarea
                  className="input-area"
                  placeholder="Enter program input here..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
              )}

              {activePanel === "PROBLEMS" && (
                <span className="empty-output">
                  No problems detected.
                </span>
              )}

            </div>
          </section>

        </main>
      </div>

      {/* STATUS BAR */}
      <footer className="status-bar">

        <div>
          <span>CodeRoom</span>
          <span>●</span>
        </div>

        <div>
          <span>UTF-8</span>
          <span>{language.toUpperCase()}</span>
          <span>
            {isSynced ? "Synced" : connectionStatus}
          </span>
        </div>

      </footer>

    </div>
  );
}

export default RoomPage;
