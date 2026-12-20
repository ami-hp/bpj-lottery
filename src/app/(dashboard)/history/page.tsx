
import type { Metadata } from "next";
import { History } from "lucide-react";

import { FeaturePlaceholder } from
        "@/components/layout/feature-placeholder";

export const metadata: Metadata = {
    title: "History",
};

export default function HistoryPage() {
    return (
        <FeaturePlaceholder
            icon={History}
            title="Never lose a winner."
            description="Explore every previous spin, see who won, and maintain the drink records for your group."
            nextStep="Step 8 — History"
        />
    );
}
