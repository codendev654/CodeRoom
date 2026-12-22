
import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import "./CodeEditor.css";

const initialCode = {
  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello CodeRoom";
    return 0;
}`,
  javascript: `console.log("Hello, World!");`,
  python: `print("Hello, World!")`,
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
};

function CodeEditor({ language, theme, fontSize }) {
  const [code, setCode] = useState(initialCode[language] || "");

  useEffect(() => {
    setCode(initialCode[language] || "");
  }, [language]);

  useEffect(() => {
    const resetCode = () => {
      setCode(initialCode[language] || "");
    };

    window.addEventListener("coderoom-reset", resetCode);

    return () => {
      window.removeEventListener("coderoom-reset", resetCode);
    };
  }, [language]);

  return (
    <div className="code-editor">
      <Editor
        height="100%"
        language={language}
        theme={theme}
        value={code}
        onChange={(value) => setCode(value || "")}
        options={{
          fontSize,
          minimap: { enabled: false },
          automaticLayout: true,
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          padding: { top: 16 },
          fontFamily: "JetBrains Mono, Consolas, monospace",
          tabSize: 4,
          wordWrap: "on",
        }}
      />
    </div>
  );
}

export default CodeEditor;
