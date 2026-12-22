
import { mkdtemp, writeFile, chmod, rm } from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { randomUUID } from "crypto";
import { spawn } from "child_process";

import { SUPPORTED_LANGUAGES } from "../constants/languages.js";
import { DOCKER_CONFIG } from "../config/docker.config.js";

// 1. Create a unique workspace
export const createExecutionWorkspace = async () => {
    const executionId = randomUUID();

    const workspacePath = await mkdtemp(
        path.join(tmpdir(), `coderroom-${executionId}-`)
    );

    await chmod(workspacePath, 0o777);

    return {
        executionId,
        workspacePath
    };
};

// 2. Write source code into a file
export const writeSourceFile = async (workspacePath, code, language) => {
    const languageConfig = SUPPORTED_LANGUAGES[language];

    if (!languageConfig) {
        throw new Error("Unsupported programming language");
    }

    const fileName = language === "java"
        ? "Main.java"
        : `main${languageConfig.extension}`;

    const filePath = path.join(workspacePath, fileName);

    await writeFile(filePath, code, {
        encoding: "utf-8",
        mode: 0o644
    });

    return fileName;
};

// 3. Get execution command
export const getExecutionCommand = (language) => {
    switch (language) {
        case "cpp":
            return [
                "sh",
                "-c",
                "g++ -std=c++17 main.cpp -o program && ./program"
            ];

        case "python":
            return ["python", "main.py"];

        case "java":
            return [
                "sh",
                "-c",
                "javac Main.java && java Main"
            ];

        case "javascript":
            return ["node", "main.js"];

        default:
            throw new Error("Unsupported programming language");
    }
};

// 4. Force-remove a running Docker container
const stopDockerContainer = (containerName) => {
    return new Promise((resolve) => {
        const killer = spawn(
            "docker",
            ["rm", "-f", containerName],
            {
                shell: false,
                stdio: "ignore"
            }
        );

        killer.on("error", () => resolve());

        killer.on("close", () => resolve());
    });
};

// 5. Execute code inside Docker
export const runDocker = (
    workspacePath,
    language,
    input = ""
) => {
    return new Promise((resolve, reject) => {
        const image = SUPPORTED_LANGUAGES[language]?.image;

        if (!image) {
            reject(new Error("Unsupported programming language"));
            return;
        }

        if (typeof input !== "string") {
            reject(new Error("Input must be a string"));
            return;
        }

        const containerName = `coderroom-${randomUUID()}`;
        const command = getExecutionCommand(language);

        const dockerArgs = [
            "run",
            "--rm",
            "-i",
            "--name", containerName,

            `--network=${DOCKER_CONFIG.networkMode}`,
            `--memory=${DOCKER_CONFIG.memory}`,
            `--cpus=${DOCKER_CONFIG.cpus}`,
            `--pids-limit=${DOCKER_CONFIG.pidsLimit}`,

            "--read-only",
            "--cap-drop=ALL",
            "--security-opt=no-new-privileges",
            "--user", "65534:65534",

            "--tmpfs",
            "/tmp:rw,nosuid,size=32m",

            "--mount",
            `type=bind,source=${workspacePath},target=/workspace`,

            "--workdir=/workspace",

            image,
            ...command
        ];

        const child = spawn("docker", dockerArgs, {
            shell: false,
            stdio: ["pipe", "pipe", "pipe"]
        });

        let stdout = "";
        let stderr = "";
        let outputSize = 0;
        let finished = false;
        let timeout;

        const finish = (callback, value) => {
            if (finished) return;

            finished = true;
            clearTimeout(timeout);
            callback(value);
        };

        // Stop container and return a controlled execution result
        const stopWithResult = async (reason) => {
            if (finished) return;

            // Mark finished immediately to prevent close-event races
            finished = true;
            clearTimeout(timeout);

            // Remove and stop the actual Docker container
            await stopDockerContainer(containerName);

            // Stop the local Docker CLI process if it is still running
            if (child.exitCode === null && !child.killed) {
                child.kill("SIGTERM");
            }

            resolve({
                stdout,
                stderr: reason,
                exitCode: null,
                timedOut: reason === "Execution timed out",
                outputLimitExceeded:
                    reason === "Maximum output size exceeded"
            });
        };

        // Execution timeout
        timeout = setTimeout(() => {
            stopWithResult("Execution timed out");
        }, DOCKER_CONFIG.timeout);

        // Capture stdout
        child.stdout.on("data", (data) => {
            if (finished) return;

            outputSize += data.length;

            if (outputSize > DOCKER_CONFIG.maxOutputSize) {
                stopWithResult("Maximum output size exceeded");
                return;
            }

            stdout += data.toString();
        });

        // Capture stderr
        child.stderr.on("data", (data) => {
            if (finished) return;

            outputSize += data.length;

            if (outputSize > DOCKER_CONFIG.maxOutputSize) {
                stopWithResult("Maximum output size exceeded");
                return;
            }

            stderr += data.toString();
        });

        // Docker startup error
        child.on("error", (error) => {
            finish(reject, error);
        });

        // Docker execution completed
        child.on("close", (exitCode) => {
            finish(resolve, {
                stdout,
                stderr,
                exitCode,
                timedOut: false,
                outputLimitExceeded: false
            });
        });

        // Send input to the program
        child.stdin.on("error", (error) => {
            if (error.code !== "EPIPE") {
                console.error("Docker input error:", error);
            }
        });

        child.stdin.end(input);
    });
};

// 6. Delete temporary workspace
export const deleteExecutionWorkspace = async (workspacePath) => {
    await rm(workspacePath, {
        recursive: true,
        force: true
    });
};
