"use client";

import React, {
  Suspense,
  useEffect,
  useId,
  useLayoutEffect,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bookmark,
  CalendarCheck2,
  Compass,
  LayoutDashboard,
  Library,
  Menu,
  Mic,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCoach } from "@/context/CoachContext";
import { getRoleMeta, getSeniorityMeta } from "@/data/taxonomy";
import { ToastRegion } from "@/components/MotionPrimitives";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  matchPrefix?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/setup", label: "Target Setup", icon: SlidersHorizontal },
  { href: "/plan", label: "Prep Plan", icon: CalendarCheck2 },
  { href: "/practice", label: "Practice Studio", icon: Mic, matchPrefix: true },
  { href: "/mock", label: "3D Mock Interview", icon: ShieldCheck },
  { href: "/questions", label: "Question Bank", icon: Library },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/progress", label: "Progress", icon: BarChart3 },
  { href: "/settings", label: "Settings & Data", icon: Settings },
];

function NavList({
  onItemNavigate,
  bookmarkCount,
  hydrated,
}: {
  onItemNavigate: () => void;
  bookmarkCount: number;
  hydrated: boolean;
}) {
  const pathname = usePathname();

  const isActive = (item: NavItem) => {
    if (item.href === "/") return pathname === "/";
    if (item.matchPrefix) return pathname.startsWith(item.href);
    return pathname === item.href;
  };

  return (
    <nav aria-label="Main navigation" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);
        const badge =
          item.href === "/saved" && hydrated && bookmarkCount > 0
            ? bookmarkCount
            : null;

        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch={false}
            onNavigate={onItemNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" aria-hidden={true} />
              <span>{item.label}</span>
            </span>
            {badge !== null ? (
              <span className="tabular-nums rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--ink-primary)] shadow-xs">
                {badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

function NavListFallback() {
  return (
    <nav aria-label="Main navigation" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--ink-secondary)]"
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden={true} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, hydrated, readiness, coachingStatus, toasts, dismissToast } =
    useCoach();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileDrawerId = useId();

  // Next.js 16 <Activity> preserves route state; ensure transient mobile menu resets when hidden
  useLayoutEffect(() => {
    return () => setMobileOpen(false);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const roleMeta = getRoleMeta(state.setup.role);
  const seniorityMeta = getSeniorityMeta(state.setup.seniority);

  const navContent = (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <Link
            href="/"
            onNavigate={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white shadow-sm">
              <Compass className="h-4 w-4" aria-hidden={true} />
            </span>
            <div>
              <span className="block text-base font-semibold tracking-tight text-[var(--ink-primary)]">
                Cadence
              </span>
              <span className="block text-[11px] font-medium text-[var(--ink-muted)]">
                Interview Studio
              </span>
            </div>
          </Link>
        </div>

        {/* Active Target Summary Pill */}
        <Link
          href="/setup"
          onNavigate={() => setMobileOpen(false)}
          className="block rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 transition hover:border-[var(--border-strong)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Active Target
            </span>
            <span className="tabular-nums text-xs font-semibold text-[var(--accent-primary)]">
              {hydrated ? `${readiness.overallReadiness}% ready` : "Loading"}
            </span>
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-[var(--ink-primary)]">
            {hydrated
              ? state.setup.configured
                ? `${seniorityMeta.shortLabel} · ${roleMeta.label}`
                : "Not configured yet"
              : "Loading profile..."}
          </p>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            {hydrated
              ? state.setup.configured
                ? "Adjust role, format, or date"
                : "Choose role & interview timeline"
              : "Restoring local workspace"}
          </p>
        </Link>

        <Suspense fallback={<NavListFallback />}>
          <NavList
            onItemNavigate={() => setMobileOpen(false)}
            bookmarkCount={state.bookmarks.length}
            hydrated={hydrated}
          />
        </Suspense>
      </div>

      {/* Honest Scope & Engine Footer */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--ink-secondary)]">
        <div className="flex items-center gap-2 font-medium text-[var(--ink-primary)]">
          <span
            className="h-2 w-2 rounded-full bg-[var(--accent-primary)]"
            aria-hidden="true"
          />
          <span>Local Guest Storage</span>
        </div>
        <p className="mt-1 leading-relaxed text-[var(--ink-muted)]">
          {coachingStatus.modeLabel}. Progress stays in this browser unless
          exported.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--accent-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      {/* Mobile Top Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <Link
          href="/"
          className="flex items-center gap-2 text-base font-semibold tracking-tight text-[var(--ink-primary)]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white">
            <Compass className="h-4 w-4" aria-hidden={true} />
          </span>
          <span>Cadence</span>
        </Link>

        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls={mobileDrawerId}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-medium text-[var(--ink-primary)]"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden={true} />
          ) : (
            <Menu className="h-4 w-4" aria-hidden={true} />
          )}
          <span>Menu</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div
          className="motion-fade fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div
            className="fixed inset-0 bg-black/35"
            onClick={() => setMobileOpen(false)}
          />
          <div
            id={mobileDrawerId}
            className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[var(--bg-surface)] p-4 shadow-xl"
          >
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-5 w-5" aria-hidden={true} />
              </button>
            </div>
            {navContent}
          </div>
        </div>
      ) : null}

      <div className="mx-auto flex max-w-[1380px]">
        {/* Persistent Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-68 shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 p-5 lg:block">
          {navContent}
        </aside>

        {/* Main Workspace */}
        <main
          id="main-content"
          className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10"
        >
          {hydrated && state.isSampleData ? (
            <div className="motion-enter mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-[var(--accent-amber-soft)] px-4 py-2.5 text-xs text-amber-950">
              <p>
                <strong>Sample Workspace Active:</strong> You are viewing
                labeled sample practice history for preview. Configure your own
                target to start fresh.
              </p>
              <Link
                href="/setup"
                className="font-semibold text-[var(--accent-amber)] underline underline-offset-2 hover:text-amber-900"
              >
                Start My Own Setup
              </Link>
            </div>
          ) : null}

          <div className="mx-auto max-w-5xl">{children}</div>

          <footer className="mx-auto mt-12 max-w-5xl border-t border-[var(--border-hairline)] pt-5 text-xs text-[var(--ink-muted)]">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span>Cadence Interview Studio</span>
              <span>
                Developed by{" "}
                <strong className="font-semibold text-[var(--ink-primary)]">
                  Rakshak MK
                </strong>{" "}
                · No:{" "}
                <a
                  href="tel:9481775083"
                  className="tabular-nums font-medium text-[var(--accent-primary)] hover:underline"
                >
                  9481775083
                </a>
              </span>
            </div>
          </footer>
        </main>
      </div>

      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
