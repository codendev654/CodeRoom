
export const SUPPORTED_LANGUAGES = {
    cpp: {
        name: "C++",
        extension: ".cpp",
        image: "gcc:latest"
    },

    python: {
        name: "Python",
        extension: ".py",
        image: "python:3.12-slim"
    },

    java: {
        name: "Java",
        extension: ".java",
        image: "eclipse-temurin:21-jdk"
    },

    javascript: {
        name: "JavaScript",
        extension: ".js",
        image: "node:22-alpine"
    }
};
