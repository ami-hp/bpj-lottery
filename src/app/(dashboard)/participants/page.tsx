
import type { Metadata } from "next";
import { Users } from "lucide-react";

import { FeaturePlaceholder } from
        "@/components/layout/feature-placeholder";

export const metadata: Metadata = {
    title: "Participants",
};

export default function ParticipantsPage() {
    return (
        <FeaturePlaceholder
            icon={Users}
            title="Your people, your lottery."
            description="Manage your group members, control who is eligible for a draw, and explore everyone's historical wins."
            nextStep="Step 5 — Participant Management"
        />
    );
}
