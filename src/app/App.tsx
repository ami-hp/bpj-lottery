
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
            className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
            Trigger Rendering Error
        </button>
    );
}

export default function App() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-100 p-6">
            <h1 className="text-3xl font-bold text-gray-900">
                React 19 Error Handling
            </h1>

            <p className="text-gray-600">
                Click the button below to test your Error Boundary.
            </p>

            <ErrorTest />
        </main>
    );
}
