"use client";

import { useRouter, usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PreferenceControls } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation();

  // Determine back navigation link based on current page
  const getBackLinkInfo = () => {
    if (pathname.includes("forgot-password") || pathname.includes("reset-password")) {
      return { path: "/login", label: t("forgotPassword.backToLogin") };
    }
    return { path: "/", label: "Back to Home" };
  };

  const backLink = getBackLinkInfo();

  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col justify-between font-sans">

      {/* Header controls (Shared) */}
      <header className="w-full border-b border-border/40 bg-background/50 backdrop-blur-md h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => router.push(backLink.path)}
          className="group inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          {backLink.label}
        </button>
        <PreferenceControls />
      </header>

      {/* Centered Main Form Container */}
      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Background blurs */}
        <div className="pointer-events-none absolute -left-20 top-1/4 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-1/4 -z-10 h-80 w-80 rounded-full bg-success/10 blur-3xl" />

        {children}
      </main>

      {/* Footer copyright (Shared) */}
      <footer className="w-full border-t border-border/40 bg-card py-6 text-center text-xs text-muted">
        <p>&copy; {new Date().getFullYear()} MediHealth Inc. All rights reserved.</p>
      </footer>

    </div>
  );
}
