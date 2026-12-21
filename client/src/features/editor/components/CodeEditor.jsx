import { useState } from "react";
import Editor from "@monaco-editor/react";

const initialCode = `#include <iostream>
using namespace std;

int main() {
    cout << "Hello CodeRoom";
    return 0;
}`;

function CodeEditor() {
  const [code, setCode] = useState(initialCode);

  const handleReset = () => {
    setCode(initialCode);
  };

  return (
    <div>
      <h2>Code Editor</h2>

      <button onClick={handleReset}>
        Reset Code
      </button>

      <div style={{ height: "500px" }}>
        <Editor
          height="100%"
          language="cpp"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value || "")}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            automaticLayout: true,
            lineNumbers: "on",
          }}
        />
      </div>
    </div>
  );
}

export default CodeEditor;
