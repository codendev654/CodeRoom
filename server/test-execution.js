
import {
    createExecutionWorkspace,
    writeSourceFile,
    runDocker,
    deleteExecutionWorkspace
} from "./src/services/execution.service.js";

const testCases = [
    {
        language: "cpp",
        code: `
#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    cout << "C++ Sum: " << a + b << endl;
    return 0;
}
`,
        input: "10 20"
    },

    {
        language: "python",
        code: `
a, b = map(int, input().split())
print("Python Sum:", a + b)
`,
        input: "10 20"
    },

    {
        language: "java",
        code: `
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();

        System.out.println("Java Sum: " + (a + b));
    }
}
`,
        input: "10 20"
    },

    {
        language: "javascript",
        code: `
const fs = require("fs");

const input = fs.readFileSync(0, "utf8").trim();
const [a, b] = input.split(/\\s+/).map(Number);

console.log("JavaScript Sum:", a + b);
`,
        input: "10 20"
    }
];


const testAllLanguages = async () => {
    for (const test of testCases) {
        let workspacePath;

        console.log(`\nTesting ${test.language}...`);

        try {
            const workspace = await createExecutionWorkspace();
            workspacePath = workspace.workspacePath;

            const fileName = await writeSourceFile(
                workspacePath,
                test.code,
                test.language
            );

            console.log("File:", fileName);

            const result = await runDocker(
                workspacePath,
                test.language,
                test.input
            );

            console.log("Output:", result.stdout);
            console.log("Error:", result.stderr);
            console.log("Exit code:", result.exitCode);

        } catch (error) {
            console.error("Failed:", error.message);

        } finally {
            if (workspacePath) {
                await deleteExecutionWorkspace(workspacePath);
            }
        }
    }
};

testAllLanguages();
