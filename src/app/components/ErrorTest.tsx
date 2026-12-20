
import { useState } from "react";

export function ErrorTest() {
    const [shouldThrow, setShouldThrow] = useState(false);

    if (shouldThrow) {
        throw new Error("Intentional React rendering error");
    }

    return (
        <button onClick={() => setShouldThrow(true)}>
            Trigger rendering error
        </button>
    );
}
