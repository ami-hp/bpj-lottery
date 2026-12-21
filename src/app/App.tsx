
import { useState } from "react";

function ErrorTest() {
    const [shouldThrow, setShouldThrow] = useState(false);

    if (shouldThrow) {
        throw new Error("Intentional React rendering error");
    }

    return (
        <button
            type="button"
            onClick={() => setShouldThrow(true)}
            className="rounded-lg bg-danger px-4 py-2 text-primary-foreground hover:bg-danger/90"
        >
            Trigger Rendering Error
        </button>
    );
}

export default function App() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6 text-foreground">
            <h1 className="text-3xl font-bold text-foreground">
                React 19 Error Handling
            </h1>

            <p className="text-muted">
                Click the button below to test your Error Boundary.
            </p>

            <ErrorTest />
        </main>
    );
}
