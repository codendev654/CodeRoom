
import {
    createExecutionWorkspace,
    writeSourceFile,
    runDocker,
    deleteExecutionWorkspace
} from "../services/execution.service.js";

export const executeCode = async (req, res, next) => {
    let workspacePath;

    try {
        const { code, language, input = "" } = req.body;

        // 1. Create temporary workspace
        const workspace = await createExecutionWorkspace();
        workspacePath = workspace.workspacePath;

        // 2. Save submitted source code
        const fileName = await writeSourceFile(
            workspacePath,
            code,
            language
        );

        // 3. Execute code inside Docker
        const result = await runDocker(
            workspacePath,
            language,
            input
        );

        // 4. Return execution result
        return res.status(200).json({
            success: true,
            message: result.timedOut
                ? "Execution timed out"
                : result.outputLimitExceeded
                    ? "Maximum output size exceeded"
                    : "Code execution completed",
            data: {
                language,
                fileName,
                output: result.stdout,
                error: result.stderr,
                exitCode: result.exitCode,
                timedOut: result.timedOut,
                outputLimitExceeded: result.outputLimitExceeded
            }
        });

    } catch (error) {
        return next(error);

    } finally {
        // 5. Always clean temporary workspace
        if (workspacePath) {
            try {
                await deleteExecutionWorkspace(workspacePath);
            } catch (cleanupError) {
                console.error(
                    "Workspace cleanup failed:",
                    cleanupError
                );
            }
        }
    }
};
