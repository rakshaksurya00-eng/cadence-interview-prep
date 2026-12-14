import type { Metadata } from "next";
import "./globals.css";
import { CoachProvider } from "@/context/CoachContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: {
    default: "Cadence — Structured Interview Preparation & Coaching Studio",
    template: "%s | Cadence",
  },
  description:
    "Role-calibrated interview preparation plans, timed one-question practice, transparent rubric feedback, and local readiness tracking.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <CoachProvider>
          <AppShell>{children}</AppShell>
        </CoachProvider>
      </body>
    </html>
  );
}
