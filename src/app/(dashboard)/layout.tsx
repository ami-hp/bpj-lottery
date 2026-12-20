
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface DashboardLayoutProps {
    children: ReactNode;
}

export default function DashboardLayout({
                                            children,
                                        }: DashboardLayoutProps) {
    return <AppShell>{children}</AppShell>;
}