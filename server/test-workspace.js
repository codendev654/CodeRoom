
import { createExecutionWorkspace, writeSourceFile } from "./src/services/execution.service.js";

const { executionId, workspacePath } = await createExecutionWorkspace();

const code = `
#include <iostream>
using namespace std;

int main() {
    cout << "Hello CodeRoom";
    return 0;
}
`;

const filePath = await writeSourceFile(
    workspacePath,
    code,
    "cpp"
);

console.log("Execution ID:", executionId);
console.log("Workspace:", workspacePath);
console.log("Source file:", filePath);
