
import type { Metadata } from "next";
import { ChartNoAxesCombined } from "lucide-react";

import { FeaturePlaceholder } from
        "@/components/layout/feature-placeholder";

export const metadata: Metadata = {
    title: "Statistics",
};

export default function StatisticsPage() {
    return (
        <FeaturePlaceholder
            icon={ChartNoAxesCombined}
            title="Discover the patterns."
            description="Compare wins, explore participation, and see how the lottery has evolved over time."
            nextStep="Step 8 — Statistics"
        />
    );
}
