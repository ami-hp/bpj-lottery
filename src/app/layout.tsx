
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Vazirmatn } from "next/font/google";

import { AppProviders } from "@/components/providers/app-providers";

import "./globals.css";

const vazirmatn = Vazirmatn({
    subsets: ["arabic", "latin"],
    variable: "--font-vazirmatn",
    display: "swap",
});

export const metadata: Metadata = {
    title: {
        default: "Weekly Spin",
        template: "%s | Weekly Spin",
    },
    description:
        "A simple and elegant personal lottery application for your weekly group draws.",
    applicationName: "Weekly Spin",
    robots: {
        index: false,
        follow: false,
    },
    referrer: "strict-origin-when-cross-origin",
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: "#0b120e",
    colorScheme: "dark",
};

interface RootLayoutProps {
    children: ReactNode;
}

export default function RootLayout({
                                       children,
                                   }: Readonly<RootLayoutProps>) {
    return (
        <html lang="en" className={vazirmatn.variable}>
        <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <AppProviders>{children}</AppProviders>
        </body>
        </html>
    );
}
