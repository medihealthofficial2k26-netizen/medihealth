"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Phone, MapPin, Check, X, Send, MessageSquare, ShieldCheck, CreditCard, HelpCircle } from "lucide-react";
import { Button, PreferenceControls, Input } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";

export default function ContactPage() {
  const router = useRouter();
  const { t } = useTranslation();

  // Contact form state
  const [form, setForm] = useState({ name: "", email: "", topic: "general", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setStatus("error");
      return;
    }

    setIsSubmitting(true);
    setStatus("idle");

    // Simulate API request
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setIsSubmitting(false);
    setStatus("success");
    setForm({ name: "", email: "", topic: "general", message: "" });

    // Clear alert after 5 seconds
    setTimeout(() => {
      setStatus("idle");
    }, 5000);
  };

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
            <button onClick={() => router.push("/app")} className="text-sm font-medium text-muted hover:text-primary transition-colors cursor-pointer">
              {t("landing.app.nav")}
            </button>
            <button onClick={() => router.push("/about")} className="text-sm font-medium text-muted hover:text-primary transition-colors cursor-pointer">
              {t("landing.nav.about")}
            </button>
            <button onClick={() => router.push("/contact")} className="text-sm font-medium text-primary transition-colors cursor-pointer">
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

        {/* Page Title */}
        <div className="text-center mb-16">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
            <MessageSquare className="h-6 w-6" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {t("landing.contact.title")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted">
            {t("landing.contact.subtitle")}
          </p>
        </div>

        {/* 2-Column Grid Layout */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          
          {/* Left Column: Cards & Contact Details */}
          <div className="space-y-6 lg:col-span-5 text-left">
            
            {/* Quick Helper Category Cards */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-primary" />
                Select a Department
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-xl bg-surface/50 p-3 hover:bg-surface transition-colors">
                  <ShieldCheck className="h-5 w-5 text-success shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">Pharmacy Verification</h4>
                    <p className="text-[10px] text-muted mt-0.5">Track licenses, GST approvals, and registration states.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-surface/50 p-3 hover:bg-surface transition-colors">
                  <CreditCard className="h-5 w-5 text-info shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">Payouts & Settlements</h4>
                    <p className="text-[10px] text-muted mt-0.5">Queries related to orders revenue, platform commissions, or invoice reports.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-surface/50 p-3 hover:bg-surface transition-colors">
                  <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-semibold text-foreground">ERP Sync Assistance</h4>
                    <p className="text-[10px] text-muted mt-0.5">Resolve connection issues or sync errors with Marg ERP databases.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Channels */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-muted">Email Support</p>
                  <p className="text-sm font-semibold text-foreground">support@medihealth-marketplace.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-muted">{t("landing.contact.phone")}</p>
                  <p className="text-sm font-semibold text-foreground">+1 (800) 555-MEDI</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-muted">{t("landing.contact.address")}</p>
                  <p className="text-sm font-semibold text-foreground">100 Healthcare Boulevard, Suite 400, New York, NY</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Dynamic Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-lg sm:p-8">
              
              {status === "success" && (
                <div className="mb-6 flex items-start gap-3 rounded-2xl bg-success-outline/10 border border-success/30 p-4 text-left text-success animate-in fade-in duration-200">
                  <Check className="h-5 w-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Message Received</p>
                    <p className="text-xs opacity-90 mt-0.5">{t("landing.contact.success")}</p>
                  </div>
                </div>
              )}

              {status === "error" && (
                <div className="mb-6 flex items-start gap-3 rounded-2xl bg-danger-outline/10 border border-danger/30 p-4 text-left text-danger animate-in fade-in duration-200">
                  <X className="h-5 w-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Submission Failed</p>
                    <p className="text-xs opacity-90 mt-0.5">{t("landing.contact.error")}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                
                {/* Name */}
                <div>
                  <label htmlFor="form-name" className="mb-1.5 block text-xs font-medium text-muted">
                    {t("landing.contact.name")}
                  </label>
                  <Input
                    id="form-name"
                    placeholder="Jane Doe"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="form-email" className="mb-1.5 block text-xs font-medium text-muted">
                    {t("landing.contact.email")}
                  </label>
                  <Input
                    id="form-email"
                    type="email"
                    placeholder="jane@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>

                {/* Topic selector */}
                <div>
                  <label htmlFor="form-topic" className="mb-1.5 block text-xs font-medium text-muted">
                    Inquiry Topic
                  </label>
                  <select
                    id="form-topic"
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    className="w-full h-10 rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none transition focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="general">General Marketplace Query</option>
                    <option value="verification">Pharmacy Onboarding & Verification</option>
                    <option value="billing">Settlement & Commission Payouts</option>
                    <option value="erpsync">Marg ERP Technical Sync</option>
                    <option value="logistics">Logistics & Delivery Fleet Support</option>
                  </select>
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="form-message" className="mb-1.5 block text-xs font-medium text-muted">
                    {t("landing.contact.message")}
                  </label>
                  <textarea
                    id="form-message"
                    rows={5}
                    placeholder="Enter details here..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-xl border border-border bg-surface p-3 text-sm text-foreground placeholder:text-muted outline-none transition focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20"
                    required
                  />
                </div>

                {/* Send Button */}
                <Button type="submit" className="w-full shadow-md shadow-primary/10" loading={isSubmitting}>
                  {isSubmitting ? (
                    t("landing.contact.sending")
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      {t("landing.contact.send")}
                    </>
                  )}
                </Button>
              </form>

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
