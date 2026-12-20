
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { AppErrorBoundary } from "./components/error-boundary/AppErrorBoundary";

const container = document.getElementById("root");

if (!container) {
    throw new Error("Root element not found");
}

const root = createRoot(container, {
    onCaughtError(error, errorInfo) {
        console.error("[React Caught Error]", error);
        console.error("Component Stack:", errorInfo.componentStack);
    },

    onUncaughtError(error, errorInfo) {
        console.error("[React Uncaught Error]", error);
        console.error("Component Stack:", errorInfo.componentStack);
    },

    onRecoverableError(error, errorInfo) {
        console.warn("[React Recoverable Error]", error);
        console.warn("Component Stack:", errorInfo.componentStack);
    },
});

root.render(
    <StrictMode>
        <AppErrorBoundary>
            <App />
        </AppErrorBoundary>
    </StrictMode>
);
