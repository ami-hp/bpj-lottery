
"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";

import {
  ChartNoAxesCombined,
  CircleDot,
  Disc3,
  Dices,
  History,
  LayoutDashboard,
  Laptop,
  LoaderCircle,
  Menu,
  Plus,
  Users,
  X,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Lottery",
    href: "/spin",
    icon: Dices,
  },
  {
    label: "Participants",
    href: "/participants",
    icon: Users,
  },
  {
    label: "Rounds",
    href: "/rounds",
    icon: CircleDot,
  },
  {
    label: "History",
    href: "/history",
    icon: History,
  },
  {
    label: "Statistics",
    href: "/statistics",
    icon: ChartNoAxesCombined,
  },
];

function getCurrentPage(pathname: string): string {
  const activeItem = navigationItems.find((item) => {
    if (item.href === "/") {
      return pathname === "/";
    }

    return (
        pathname === item.href ||
        pathname.startsWith(`${item.href}/`)
    );
  });

  return activeItem?.label ?? "Weekly Spin";
}

interface NavigationLinksProps {
  pathname?: string;
  onNavigate: () => void;
}

function NavigationLinkStatus({
  isActive,
  label,
}: {
  isActive: boolean;
  label: string;
}) {
  const { pending } = useLinkStatus();

  return (
    <>
      <span className="sr-only" aria-live="polite">
        {pending ? `Loading ${label}` : ""}
      </span>
      <span
        aria-hidden="true"
        className="ml-auto flex size-4 items-center justify-center"
      >
        {pending ? (
          <LoaderCircle size={15} className="animate-spin text-primary" />
        ) : isActive ? (
          <span className="size-1.5 rounded-full bg-primary" />
        ) : null}
      </span>
    </>
  );
}

function NavigationLinks({ pathname, onNavigate }: NavigationLinksProps) {
  return navigationItems.map((item) => {
    const Icon = item.icon;
    const isActive = pathname !== undefined && (
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    );

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors duration-200",
          isActive
            ? "bg-primary/10 text-primary"
            : "text-muted hover:bg-surface-hover hover:text-foreground"
        )}
      >
        <Icon
          size={19}
          strokeWidth={1.8}
          className={cn(
            "shrink-0 transition-colors",
            isActive
              ? "text-primary"
              : "text-subtle group-hover:text-foreground"
          )}
        />
        <span>{item.label}</span>
        <NavigationLinkStatus isActive={isActive} label={item.label} />
      </Link>
    );
  });
}

function ActiveNavigationLinks({ onNavigate }: Omit<NavigationLinksProps, "pathname">) {
  const pathname = usePathname();

  return <NavigationLinks pathname={pathname} onNavigate={onNavigate} />;
}

function CurrentPageTitle() {
  const pathname = usePathname();

  return getCurrentPage(pathname);
}

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({
                           children,
                         }: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] =
      useState(false);

  function closeMobileNavigation() {
    setMobileNavOpen(false);
  }

  return (
      <div className="min-h-screen bg-background">

        {/* Mobile backdrop */}

        {mobileNavOpen && (
            <button
                type="button"
                aria-label="Close navigation"
                className="fixed inset-0 z-40 bg-overlay/70 backdrop-blur-sm md:hidden"
                onClick={closeMobileNavigation}
            />
        )}

        {/* Sidebar */}

        <aside
            aria-label="Main sidebar"
            className={cn(
                "fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-border bg-surface transition-transform duration-300 md:translate-x-0",
                mobileNavOpen
                    ? "translate-x-0"
                    : "-translate-x-full"
            )}
        >

          {/* Brand */}

          <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-border px-6">

            <Link
                href="/"
                onClick={closeMobileNavigation}
                className="flex items-center gap-3"
            >

            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Disc3 size={23} strokeWidth={2} />
            </span>

              <span className="text-xl font-bold tracking-tight">
              Weekly
              <span className="text-primary">Spin</span>
            </span>

            </Link>

            <button
                type="button"
                aria-label="Close menu"
                onClick={closeMobileNavigation}
                className="rounded-lg p-2 text-muted transition hover:bg-surface-hover hover:text-foreground md:hidden"
            >
              <X size={20} />
            </button>

          </div>

          {/* Navigation */}

          <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-7">

            <p className="mb-4 px-3 text-[10px] font-semibold tracking-[0.18em] text-subtle">
              WORKSPACE
            </p>

            <Suspense fallback={<NavigationLinks onNavigate={closeMobileNavigation} />}>
              <ActiveNavigationLinks onNavigate={closeMobileNavigation} />
            </Suspense>

          </nav>

          {/* Workspace information */}

          <div className="border-t border-border p-4">

            <div className="rounded-xl border border-border bg-surface-elevated p-3">

              <div className="mb-2 flex items-center gap-2">

              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Laptop size={16} />
              </span>

                <span className="text-xs font-semibold text-foreground">
                Personal workspace
              </span>

              </div>

              <p className="text-[11px] leading-5 text-muted">
                Running locally. Your lottery data is stored in your SQLite database.
              </p>

            </div>

            <p className="mt-4 text-center text-[10px] text-subtle">
              WEEKLY SPIN · LOCAL EDITION
            </p>

          </div>

        </aside>

        {/* Main application */}

        <div className="min-h-screen md:pl-[264px]">

          {/* Header */}

          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

            <div className="flex min-w-0 items-center gap-3">

              <button
                  type="button"
                  aria-label="Open navigation"
                  aria-expanded={mobileNavOpen}
                  onClick={() => setMobileNavOpen(true)}
                  className="rounded-lg border border-border p-2 text-muted transition hover:bg-surface-hover hover:text-foreground md:hidden"
              >
                <Menu size={19} />
              </button>

              <div className="min-w-0">

                <p className="text-[10px] font-semibold tracking-[0.16em] text-subtle">
                  WEEKLY SPIN
                </p>

                <h1 className="truncate text-base font-semibold text-foreground sm:text-lg">
                  <Suspense fallback="Weekly Spin">
                    <CurrentPageTitle />
                  </Suspense>
                </h1>

              </div>

            </div>

            <div className="flex items-center gap-3">

              <div className="hidden items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 sm:flex">

                <span className="size-1.5 rounded-full bg-primary" />

                <span className="text-[11px] font-medium text-muted">
                Local workspace
              </span>

              </div>

              <Link
                  href="/rounds"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground transition hover:bg-primary-strong sm:px-4 sm:text-sm"
              >
                <Plus size={17} />

                <span className="hidden sm:inline">
                New round
              </span>

                <span className="sm:hidden">
                New
              </span>

              </Link>

            </div>

          </header>

          {/* Route content */}

          <main className="page-container min-h-[calc(100vh-76px)] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>

          <footer className="border-t border-border px-6 py-5 text-center text-[11px] text-subtle">
            Weekly Spin · Made for your weekly ritual.
          </footer>

        </div>

      </div>
  );
}
