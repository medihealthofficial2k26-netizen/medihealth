"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, Shield, Cpu, Truck, CheckCircle2, Heart, Award } from "lucide-react";
import { Button, PreferenceControls } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";

export default function AboutPage() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      
      {/* Sticky Header / Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => router.push("/")}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/20">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14h-2v-4H6v-2h4V7h2v4h4v2h-4v4z" />
              </svg>
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-foreground">{t("brand.name")}</span>
              <span className="hidden sm:block text-[10px] text-muted -mt-1">{t("brand.tagline")}</span>
            </div>
          </div>

          {/* Navigation Links (Back to home anchors) */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            <button onClick={() => router.push("/#home")} className="text-sm font-medium text-muted hover:text-primary transition-colors cursor-pointer">
              {t("landing.nav.home")}
            </button>
            <button onClick={() => router.push("/#features")} className="text-sm font-medium text-muted hover:text-primary transition-colors cursor-pointer">
              {t("landing.nav.features")}
            </button>
            <button onClick={() => router.push("/app")} className="text-sm font-medium text-muted hover:text-primary transition-colors cursor-pointer">
              {t("landing.app.nav")}
            </button>
            <button onClick={() => router.push("/")} className="text-sm font-medium text-primary transition-colors cursor-pointer">
              {t("landing.nav.about")}
            </button>
            <button onClick={() => router.push("/contact")} className="text-sm font-medium text-muted hover:text-primary transition-colors cursor-pointer">
              {t("landing.nav.contact")}
            </button>
          </nav>

          {/* Preferences and CTA */}
          <div className="flex items-center gap-4">
            <PreferenceControls />
            <Button size="sm" variant="outline" className="hidden sm:inline-flex" onClick={() => router.push("/#portals")}>
              {t("landing.nav.portals")}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <button
          onClick={() => router.push("/")}
          className="group mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to Home
        </button>

        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
            <Heart className="h-6 w-6" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {t("landing.about.title")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-primary font-medium">
            {t("landing.about.subtitle")}
          </p>
        </div>

        {/* Vision and Mission Split */}
        <div className="grid gap-8 md:grid-cols-2 mb-16">
          <div className="rounded-3xl border border-border bg-card p-8 text-left shadow-sm">
            <h2 className="text-xl font-bold text-foreground mb-4">Our Vision</h2>
            <p className="text-muted leading-relaxed">
              We envision a fully connected digital healthcare network where pharmacies, distributors, and platform administrators collaborate effortlessly. By breaking down technical barriers and automating standard practices, we ensure patients receive the correct medicine precisely when they need it.
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-8 text-left shadow-sm">
            <h2 className="text-xl font-bold text-foreground mb-4">Our Mission</h2>
            <p className="text-muted leading-relaxed">
              Our mission is to build highly reliable, secure, and compliant pharmacy marketplace software. We integrate real-time ERP synchronization, pharmacist-controlled prescription verification, and localized logistics routing to bring transparency, speed, and safety to every order.
            </p>
          </div>
        </div>

        {/* Core Pillars */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold tracking-tight text-center text-foreground mb-8">
            The Three Pillars of Our Platform
          </h2>

          <div className="space-y-6">
            {/* Pillar 1: Compliance */}
            <div className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-border bg-card p-6 text-left shadow-sm">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Pharmacist & Prescription Compliance</h3>
                <p className="mt-1 text-sm text-muted leading-relaxed">
                  Every order that contains prescriptive medicine must pass our digitalized prescription verification queue. This workflow matches doctor notes with catalog items, ensuring 100% medical accuracy and regulatory compliance before dispatch.
                </p>
              </div>
            </div>

            {/* Pillar 2: Automation */}
            <div className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-border bg-card p-6 text-left shadow-sm">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
                <Cpu className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Marg ERP Synchronization</h3>
                <p className="mt-1 text-sm text-muted leading-relaxed">
                  We bridge local retail pharmacies with the digital cloud. Through scheduling and real-time triggers, product inventory, barcode mapping, pricing alterations, and invoices are synced automatically with local Marg ERP databases.
                </p>
              </div>
            </div>

            {/* Pillar 3: Speed */}
            <div className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-border bg-card p-6 text-left shadow-sm">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-info/10 text-info">
                <Truck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Optimized Logistics Network</h3>
                <p className="mt-1 text-sm text-muted leading-relaxed">
                  Our delivery backend assigns nearby logistics drivers dynamically. It calculates optimized paths, displays live driver location updates, and presents store owners and patients with accurate estimates (ETA) for dispatch.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Company Core Values */}
        <div className="rounded-3xl border border-border bg-surface/30 p-8 mb-8 text-left">
          <div className="flex items-center gap-3 mb-6">
            <Award className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">Our Core Values</h2>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-success mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground">Safety First</h4>
                <p className="text-xs text-muted mt-0.5">We maintain strict pharmacist oversight checks for all prescription handoffs.</p>
              </div>
            </div>

            <div className="flex gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-success mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground">Absolute Reliability</h4>
                <p className="text-xs text-muted mt-0.5">Auto ERP sync guarantees that you never display or sell out-of-stock items.</p>
              </div>
            </div>

            <div className="flex gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-success mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground">User Empowerment</h4>
                <p className="text-xs text-muted mt-0.5">Clear visual analytics dashboards allow merchants to drive sales and growth.</p>
              </div>
            </div>

            <div className="flex gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-success mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground">Technical Simplicity</h4>
                <p className="text-xs text-muted mt-0.5">Seamless UI structures reduce cognitive load for administrators and store owners.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center mt-12">
          <Button size="lg" className="shadow-md shadow-primary/10" onClick={() => router.push("/#portals")}>
            Launch Portal Dashboard
          </Button>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-card py-8 mt-16">
        <div className="mx-auto max-w-4xl px-4 text-center text-xs text-muted">
          <p>&copy; {new Date().getFullYear()} MediHealth Inc. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}
