import type { Metadata } from "next";
import { Disc3 } from "lucide-react";

import { FeaturePlaceholder } from
        "@/components/layout/feature-placeholder";

export const metadata: Metadata = {
    title: "Rounds",
};

export default function RoundsPage() {
    return (
        <FeaturePlaceholder
            icon={Disc3}
            title="Every round has a story."
            description="Create lottery rounds, organize multiple spins, and manage when a round is completed."
            nextStep="Step 6 — Round Management"
        />
    );
}
