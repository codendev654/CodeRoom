import { SUPPORTED_LANGUAGES } from "../constants/languages.js";

export const validateExecutionRequest = (req, res, next) => {
    const { code, language, input = "" } = req.body ?? {};

    if (typeof code !== "string" || code.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Source code is required"
        });
    }

    if (
        typeof language !== "string" ||
        !Object.hasOwn(SUPPORTED_LANGUAGES, language)
    ) {
        return res.status(400).json({
            success: false,
            message: "Unsupported programming language"
        });
    }

    if (typeof input !== "string") {
        return res.status(400).json({
            success: false,
            message: "Input must be a string"
        });
    }

    if (Buffer.byteLength(code, "utf8") > 64 * 1024) {
        return res.status(413).json({
            success: false,
            message: "Source code exceeds 64 KB"
        });
    }

    if (Buffer.byteLength(input, "utf8") > 64 * 1024) {
        return res.status(413).json({
            success: false,
            message: "Input exceeds 64 KB"
        });
    }

    next();
};
