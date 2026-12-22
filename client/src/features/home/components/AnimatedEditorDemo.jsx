
import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import "./AnimatedEditorDemo.css";

const demos = [
  {
    language: "cpp",
    fileName: "main.cpp",
    code: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, CodeRoom!";
    return 0;
}`,
    output: "Hello, CodeRoom!\nProcess finished with exit code 0",
  },
  {
    language: "javascript",
    fileName: "index.js",
    code: `const greet = (name) => {
    return \`Hello, \${name}!\`;
};

console.log(greet("CodeRoom"));`,
    output: "Hello, CodeRoom!\nProcess finished with exit code 0",
  },
  {
    language: "python",
    fileName: "main.py",
    code: `def greet(name):
    return f"Hello, {name}!"

message = greet("CodeRoom")
print(message)`,
    output: "Hello, CodeRoom!\nProcess finished with exit code 0",
  },
  {
    language: "java",
    fileName: "Main.java",
    code: `public class Main {
    public static void main(String[] args) {
        String message = "Hello, CodeRoom!";
        System.out.println(message);
    }
}`,
    output: "Hello, CodeRoom!\nProcess finished with exit code 0",
  },
];

function AnimatedEditorDemo() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [phase, setPhase] = useState("typing");

  const editorRef = useRef(null);

  const currentDemo = demos[activeIndex];

  // Automatically type code and switch languages.
  useEffect(() => {
    const demo = demos[activeIndex];

    let position = 0;
    let outputTimer;

    setCode("");
    setOutput("");
    setPhase("typing");

    const typingTimer = setInterval(() => {
      position++;

      setCode(demo.code.slice(0, position));

      if (position >= demo.code.length) {
        clearInterval(typingTimer);

        setPhase("running");

        outputTimer = setTimeout(() => {
          setOutput(demo.output);
          setPhase("done");
        }, 700);
      }
    }, 35);

    const switchTimer = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % demos.length);
    }, 7000);

    return () => {
      clearInterval(typingTimer);
      clearTimeout(outputTimer);
      clearTimeout(switchTimer);
    };
  }, [activeIndex]);

  // Move the editor cursor as code appears.
  useEffect(() => {
    if (!editorRef.current || !code) return;

    const lines = code.split("\n");
    const lineNumber = lines.length;
    const column = lines[lineNumber - 1].length + 1;

    editorRef.current.setPosition({
      lineNumber,
      column,
    });

    editorRef.current.revealPositionInCenter({
      lineNumber,
      column,
    });
  }, [code]);

  const handleEditorMount = (editor) => {
    editorRef.current = editor;
  };

  return (
    <div className="animated-demo">
      <div className="demo-titlebar">
        <div className="demo-window-controls">
          <span className="window-dot red"></span>
          <span className="window-dot yellow"></span>
          <span className="window-dot green"></span>
        </div>

        <div className="demo-title">
          CodeRoom — {currentDemo.fileName}
        </div>

        <div className="demo-live">
          <span></span>
          Live Demo
        </div>
      </div>

      <div className="demo-toolbar">
        <div className="demo-file">
          <span>📄</span>
          {currentDemo.fileName}
        </div>

        <div className="demo-language">
          {currentDemo.language.toUpperCase()}
        </div>
      </div>

      <div className="demo-editor">
        <Editor
          height="300px"
          language={currentDemo.language}
          theme="vs-dark"
          value={code}
          onMount={handleEditorMount}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            lineNumbers: "on",
            fontSize: 13,
            fontFamily: "monospace",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            wordWrap: "on",
            padding: { top: 15 },
            cursorBlinking: "smooth",
            cursorStyle: "line",
            renderLineHighlight: "all",
            contextmenu: false,
            folding: false,
            glyphMargin: false,
            overviewRulerLanes: 0,
            scrollbar: {
              vertical: "hidden",
              horizontal: "hidden",
            },
          }}
        />
      </div>

      <div className="demo-output">
        <div className="demo-output-header">
          <span>TERMINAL</span>

          <span className={`demo-status ${phase}`}>
            {phase === "typing" && "● Typing code"}
            {phase === "running" && "● Running"}
            {phase === "done" && "● Finished"}
          </span>
        </div>

        <pre>
          {output || (
            phase === "running"
              ? "Executing code..."
              : "Waiting for execution..."
          )}
        </pre>
      </div>

      <div className="demo-footer">
        <span>⌘ CodeRoom</span>
        <span>UTF-8</span>
        <span>{currentDemo.language.toUpperCase()}</span>
      </div>
    </div>
  );
}

export default AnimatedEditorDemo;
