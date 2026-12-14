"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Check, Phone, ShieldCheck, MapPin, Database, Camera, Navigation, Landmark, Zap, Layout, Download } from "lucide-react";
import { Button, PreferenceControls, ApkQrCode, APK_DOWNLOAD_PATH } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";

export default function MobileAppPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"patient" | "delivery">("patient");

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

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            <button onClick={() => router.push("/#home")} className="text-sm font-medium text-muted hover:text-primary transition-colors cursor-pointer">
              {t("landing.nav.home")}
            </button>
            <button onClick={() => router.push("/#features")} className="text-sm font-medium text-muted hover:text-primary transition-colors cursor-pointer">
              {t("landing.nav.features")}
            </button>
            <button onClick={() => router.push("/about")} className="text-sm font-medium text-muted hover:text-primary transition-colors cursor-pointer">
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
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <button
          onClick={() => router.push("/")}
          className="group mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to Home
        </button>

        {/* Hero Area */}
        <div className="text-center mb-12">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-success/10 text-success mb-4">
            <Zap className="h-6 w-6" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {t("landing.app.title")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted">
            {t("landing.app.subtitle")}
          </p>
        </div>

        {/* Unified App Core Concept Section */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center mb-16">
          
          {/* Left Column: Visual Mockup Showcase */}
          <div className="lg:col-span-5 flex justify-center">
            {/* Phone Visual rendering current active tab */}
            <div className="relative mx-auto h-[480px] w-[240px] rounded-[40px] border-[6px] border-foreground bg-card shadow-2xl overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 h-5 w-28 bg-foreground rounded-b-xl z-20 flex items-center justify-center">
                <div className="h-1 w-1 rounded-full bg-slate-800 ml-4" />
              </div>
              
              <div className="h-full w-full bg-surface p-4 pt-8 flex flex-col justify-between text-left text-xs font-sans relative">
                
                {/* Header */}
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="font-bold text-[10px]">MediHealth Ecosystem</span>
                  <span className="text-[8px] bg-primary-light text-primary px-1.5 py-0.2 rounded font-semibold capitalize">{activeTab} Mode</span>
                </div>

                {/* Patient Content */}
                {activeTab === "patient" && (
                  <div className="flex-1 flex flex-col justify-start space-y-3 mt-4 animate-in fade-in duration-200">
                    <div className="bg-card rounded-xl p-3 border border-border">
                      <p className="font-semibold text-[10px]">Upload Doctor Slip</p>
                      <div className="mt-2 h-14 border border-dashed border-border rounded-lg flex items-center justify-center text-muted gap-1 text-[9px]">
                        <Camera className="h-4 w-4" /> Tap to Scan
                      </div>
                    </div>
                    <div className="bg-card rounded-xl p-2.5 border border-border flex items-center justify-between">
                      <div>
                        <p className="font-bold text-[9px]">Aspirin 75mg</p>
                        <p className="text-[7px] text-muted">Prescribed dose</p>
                      </div>
                      <span className="text-[8px] text-success font-semibold flex items-center gap-0.5">
                        <Check className="h-2.5 w-2.5" /> Checked
                      </span>
                    </div>
                  </div>
                )}

                {/* Delivery Content */}
                {activeTab === "delivery" && (
                  <div className="flex-1 flex flex-col justify-start space-y-3 mt-4 animate-in fade-in duration-200">
                    <div className="bg-card rounded-xl p-2.5 border border-border">
                      <p className="font-bold text-[10px]">Logistics Route</p>
                      <p className="text-[8px] text-muted">Next drop: 504 Main St.</p>
                    </div>
                    <div className="bg-success/5 border border-success/20 rounded-xl p-2.5 text-[8px] flex items-center justify-between">
                      <span>Delivery Payout</span>
                      <span className="font-bold text-success">+$8.40</span>
                    </div>
                    <div className="h-20 bg-slate-200 rounded-lg flex items-center justify-center text-[9px] text-muted">
                      🗺️ GPS Tracking Active
                    </div>
                  </div>
                )}

                {/* Merchant Mobile View removed */}

                {/* Footer */}
                <div className="border-t border-border pt-2 flex justify-around text-[8px] text-muted">
                  <span className="font-bold text-primary">Overview</span>
                  <span>Logs</span>
                  <span>Settings</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Tabbed Feature Sets */}
          <div className="lg:col-span-7 text-left flex flex-col justify-start">
            
            {/* Tab Switches */}
            <div className="flex border-b border-border mb-6">
              <button
                onClick={() => setActiveTab("patient")}
                className={`pb-3 text-sm font-bold border-b-2 mr-6 transition-colors cursor-pointer ${
                  activeTab === "patient" ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground"
                }`}
              >
                {t("landing.app.features.customer.label")}
              </button>
              <button
                onClick={() => setActiveTab("delivery")}
                className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === "delivery" ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground"
                }`}
              >
                {t("landing.app.features.delivery.label")}
              </button>
            </div>

            {/* Tab Panels */}
            {activeTab === "patient" && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-xl font-bold text-foreground">{t("landing.app.features.customer.title")}</h3>
                  <p className="mt-2 text-muted leading-relaxed">{t("landing.app.features.customer.desc")}</p>
                </div>
                
                <ul className="space-y-3 text-sm text-muted">
                  <li className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span><strong>Optical Prescription Scanner:</strong> Upload high-res images directly from the app. Our platform digitizes entries automatically.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span><strong>Real-time Route Tracking:</strong> Monitor your delivery rider's location and receive estimated arrivals (ETA) directly.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span><strong>Pharmacist Live Verification:</strong> Review approval notes, chat warnings, or recommended substitutes for unavailable items.</span>
                  </li>
                </ul>
              </div>
            )}

            {activeTab === "delivery" && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-xl font-bold text-foreground">{t("landing.app.features.delivery.title")}</h3>
                  <p className="mt-2 text-muted leading-relaxed">{t("landing.app.features.delivery.desc")}</p>
                </div>

                <ul className="space-y-3 text-sm text-muted">
                  <li className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span><strong>GPS Turn-by-Turn Navigation:</strong> Calculates optimized logistics routes to complete batch pickups and drops efficiently.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span><strong>E-Signature & Proof of Delivery:</strong> Snap photos of medication packages, verify signatures, or use OTP confirm handovers.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span><strong>Logistics Payout Calculator:</strong> Track and withdraw delivery fees, tip totals, and bonuses in real-time.</span>
                  </li>
                </ul>
              </div>
            )}

            {/* Merchant Panel removed: Merchants are Web-only */}

          </div>

        </div>

        {/* QR Code and Stores Directory Area */}
        <div className="rounded-3xl border border-border bg-card p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8 text-left">
          <div className="space-y-4 max-w-xl">
            <h2 className="text-2xl font-bold text-foreground">Scan & Install Today</h2>
            <p className="text-sm text-muted leading-relaxed">
              MediHealth runs as a single application with built-in switching capability. Enter your credentials, and the interface will dynamically adjust to your role (Customer, Delivery Driver, or Store Owner).
            </p>
            
            {/* Badges */}
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={APK_DOWNLOAD_PATH}
                download="MediHealth.apk"
                className="inline-flex items-center gap-2.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/20 hover:opacity-95 transition-opacity"
              >
                <Download className="h-4 w-4" />
                <span>Download Android APK (51.3 MB)</span>
              </a>

              <a
                href={APK_DOWNLOAD_PATH}
                download="MediHealth.apk"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 hover:bg-surface-hover transition-colors"
              >
                <span className="text-lg">🤖</span>
                <div className="text-left text-xs">
                  <p className="text-[9px] text-muted uppercase">Direct APK</p>
                  <p className="font-bold -mt-0.5">{t("landing.app.playStore")}</p>
                </div>
              </a>

              <a href="#apple" className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 hover:bg-surface-hover transition-colors">
                <span className="text-lg">🍎</span>
                <div className="text-left text-xs">
                  <p className="text-[9px] text-muted uppercase">Download on</p>
                  <p className="font-bold -mt-0.5">{t("landing.app.appStore")}</p>
                </div>
              </a>
            </div>
          </div>

          {/* Real Scannable QR Code for APK Download */}
          <div className="flex items-center gap-4 border border-border bg-surface/50 p-4 rounded-2xl shadow-inner">
            <ApkQrCode size={96} className="shrink-0" />
            <div>
              <p className="text-sm font-bold text-foreground">{t("landing.app.qrLabel")}</p>
              <p className="text-xs text-muted mt-0.5">Scan with phone camera to download MediHealth.apk</p>
              <a
                href={APK_DOWNLOAD_PATH}
                download="MediHealth.apk"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline mt-1"
              >
                <Download className="h-3 w-3" />
                <span>Or tap here to download APK</span>
              </a>
            </div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-card py-8 mt-16">
        <div className="mx-auto max-w-5xl px-4 text-center text-xs text-muted">
          <p>&copy; {new Date().getFullYear()} MediHealth Inc. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}
