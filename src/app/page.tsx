"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Pill,
  Stethoscope,
  Building2,
  Ambulance,
  FlaskConical,
  HeartPulse,
  Store,
  Users,
  Activity,
  PhoneCall,
  Heart,
  Truck,
  ShieldCheck,
  Server,
  BarChart3,
  Mail,
  Phone,
  MapPin,
  Check,
  ArrowRight,
  Menu,
  X,
  Database,
  ChevronDown,
  ChevronUp,
  Sparkles,
  HelpCircle,
  Search,
  CalendarCheck,
  Smartphone,
  Download,
  CheckCircle2,
  Clock,
  Star,
  HeartHandshake,
  Shield,
  Award,
  ChevronRight,
  Wind,
  Droplets,
  ShieldPlus,
  Eye,
  Smile,
  Dna,
  Brain,
  Flame,
} from "lucide-react";
import { Button, PreferenceControls, Input, ApkQrCode, APK_DOWNLOAD_PATH } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";
import { healthcareService } from "@/services/healthcare.service";

type ServiceKey =
  | "medicine"
  | "doctor"
  | "hospital"
  | "ambulance"
  | "bloodTest"
  | "physiotherapy"
  | "pharmacy"
  | "homeCare"
  | "healthCheckup"
  | "helpline";

type ServiceCategory = "all" | "emergency" | "consultation" | "homecare" | "pharmacy";

interface ServiceItem {
  key: ServiceKey;
  category: ServiceCategory;
  isEmergency?: boolean;
  accentBg: string;
  iconColor: string;
  badgeBg: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SERVICES_LIST: ServiceItem[] = [
  {
    key: "medicine",
    category: "emergency",
    accentBg: "bg-emerald-500/10 border-emerald-500/20",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    badgeBg: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    icon: Pill,
  },
  {
    key: "doctor",
    category: "consultation",
    accentBg: "bg-blue-500/10 border-blue-500/20",
    iconColor: "text-blue-600 dark:text-blue-400",
    badgeBg: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
    icon: Stethoscope,
  },
  {
    key: "hospital",
    category: "consultation",
    accentBg: "bg-cyan-500/10 border-cyan-500/20",
    iconColor: "text-cyan-600 dark:text-cyan-400",
    badgeBg: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/20",
    icon: Building2,
  },
  {
    key: "ambulance",
    category: "emergency",
    isEmergency: true,
    accentBg: "bg-red-500/10 border-red-500/20",
    iconColor: "text-red-600 dark:text-red-400",
    badgeBg: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
    icon: Ambulance,
  },
  {
    key: "bloodTest",
    category: "homecare",
    accentBg: "bg-purple-500/10 border-purple-500/20",
    iconColor: "text-purple-600 dark:text-purple-400",
    badgeBg: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20",
    icon: FlaskConical,
  },
  {
    key: "physiotherapy",
    category: "homecare",
    accentBg: "bg-indigo-500/10 border-indigo-500/20",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    badgeBg: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20",
    icon: HeartPulse,
  },
  {
    key: "pharmacy",
    category: "pharmacy",
    accentBg: "bg-amber-500/10 border-amber-500/20",
    iconColor: "text-amber-600 dark:text-amber-400",
    badgeBg: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
    icon: Store,
  },
  {
    key: "homeCare",
    category: "homecare",
    accentBg: "bg-teal-500/10 border-teal-500/20",
    iconColor: "text-teal-600 dark:text-teal-400",
    badgeBg: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20",
    icon: Users,
  },
  {
    key: "healthCheckup",
    category: "consultation",
    accentBg: "bg-emerald-500/10 border-emerald-500/20",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    badgeBg: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    icon: Activity,
  },
  {
    key: "helpline",
    category: "emergency",
    isEmergency: true,
    accentBg: "bg-rose-500/10 border-rose-500/20",
    iconColor: "text-rose-600 dark:text-rose-400",
    badgeBg: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
    icon: PhoneCall,
  },
];

export default function HomePage() {
  const router = useRouter();
  const { t } = useTranslation();

  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Services filtering & search
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Mobile app active preview mode
  const [activeAppMode, setActiveAppMode] = useState<"customer" | "delivery">("customer");

  // Contact form state
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  // Accordion state & category filter
  const [openFaq, setOpenFaq] = useState<number | null>(1);
  const [faqCategory, setFaqCategory] = useState<"all" | "services" | "pharmacy" | "emergency">("all");
  const toggleFaq = (num: number) => setOpenFaq(openFaq === num ? null : num);

  const faqQuestions = useMemo(() => {
    const allList = [
      { num: 1, cats: ["services", "pharmacy"] },
      { num: 2, cats: ["emergency", "services"] },
      { num: 3, cats: ["services"] },
      { num: 4, cats: ["pharmacy"] },
      { num: 5, cats: ["pharmacy"] },
      { num: 6, cats: ["services"] },
      { num: 7, cats: ["emergency", "services"] },
      { num: 8, cats: ["services"] },
    ];
    if (faqCategory === "all") return allList;
    return allList.filter((item) => item.cats.includes(faqCategory));
  }, [faqCategory]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      setSubmitStatus("error");
      return;
    }
    setIsSubmitting(true);
    setSubmitStatus("idle");
    try {
      await healthcareService.submitContact(contactForm);
      setSubmitStatus("success");
      setContactForm({ name: "", email: "", message: "" });
    } catch {
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
      setTimeout(() => {
        setSubmitStatus("idle");
      }, 4000);
    }
  };

  // Dynamic active navigation tab state
  const [activeSection, setActiveSection] = useState<string>("home");

  useEffect(() => {
    const sectionIds = [
      "home",
      "services",
      "specialties",
      "health-packages",
      "app-download",
      "how-it-works",
      "features",
      "about",
      "why-us",
      "testimonials",
      "faq",
      "contact",
    ];
    
    const handleScrollSpy = () => {
      const scrollPosition = window.scrollY + 140; // buffer for sticky header + breathing room

      // Activate contact when scrolled near the bottom
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
        setActiveSection("contact");
        return;
      }

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const id = sectionIds[i];
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScrollSpy, { passive: true });
    handleScrollSpy();
    return () => window.removeEventListener("scroll", handleScrollSpy);
  }, []);

  const handleScroll = (id: string) => {
    setMobileMenuOpen(false);
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 68;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const isSectionActive = (id: string) => {
    if (activeSection === id) return true;
    if (id === "services" && (activeSection === "specialties" || activeSection === "health-packages")) return true;
    if (id === "features" && (activeSection === "about" || activeSection === "why-us" || activeSection === "testimonials")) return true;
    return false;
  };

  const getNavLinkClass = (id: string) => {
    const isActive = isSectionActive(id);
    return isActive
      ? "text-primary font-semibold relative py-1 px-2 transition-colors cursor-pointer whitespace-nowrap after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:bg-primary after:rounded-full"
      : "text-muted-foreground hover:text-foreground font-medium py-1 px-2 transition-colors cursor-pointer whitespace-nowrap";
  };

  const getMobileNavLinkClass = (id: string) => {
    const isActive = isSectionActive(id);
    return isActive
      ? "flex w-full items-center px-3 py-2 rounded-lg text-sm font-semibold bg-primary/10 text-primary transition-colors text-left"
      : "flex w-full items-center px-3 py-2 rounded-lg text-sm font-medium text-foreground/80 hover:bg-surface hover:text-primary transition-colors text-left";
  };

  // Filter services by category and search
  const filteredServices = useMemo(() => {
    return SERVICES_LIST.filter((srv) => {
      const matchesCategory =
        selectedCategory === "all" ||
        (selectedCategory === "emergency" && (srv.category === "emergency" || srv.isEmergency)) ||
        srv.category === selectedCategory;

      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      const title = t(`landing.services.items.${srv.key}.title`).toLowerCase();
      const tag = t(`landing.services.items.${srv.key}.tag`).toLowerCase();
      const desc = t(`landing.services.items.${srv.key}.desc`).toLowerCase();

      return title.includes(q) || tag.includes(q) || desc.includes(q);
    });
  }, [selectedCategory, searchQuery, t]);

  return (
    <div className="relative min-h-screen bg-background text-foreground selection:bg-primary/20">
      
      {/* Sticky Header / Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 shadow-xs transition-all">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Brand Logo & Tagline */}
          <div 
            className="flex items-center gap-2.5 cursor-pointer group select-none shrink-0 mr-3 lg:mr-6" 
            onClick={() => handleScroll("home")}
          >
            <div className="flex h-9.5 w-9.5 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-200">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14h-2v-4H6v-2h4V7h2v4h4v2h-4v4z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-bold tracking-tight text-foreground leading-none">
                {t("brand.name")}
              </span>
              <span className="text-[10px] font-medium tracking-wide text-muted-foreground/80 mt-1">
                {t("brand.tagline")}
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-3 text-xs xl:text-sm font-medium">
            <button 
              onClick={() => handleScroll("home")} 
              className={getNavLinkClass("home")}
            >
              {t("landing.nav.home")}
            </button>
            <button 
              onClick={() => handleScroll("services")} 
              className={`${getNavLinkClass("services")} flex items-center gap-1.5`}
            >
              <span>{t("landing.nav.services")}</span>
              <span className={`inline-flex items-center justify-center rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                activeSection === "services" 
                  ? "bg-primary text-white" 
                  : "bg-primary/10 border border-primary/20 text-primary"
              }`}>
                10
              </span>
            </button>
            <button 
              onClick={() => handleScroll("app-download")} 
              className={getNavLinkClass("app-download")}
            >
              {t("landing.nav.app")}
            </button>
            <button 
              onClick={() => handleScroll("how-it-works")} 
              className={getNavLinkClass("how-it-works")}
            >
              {t("landing.nav.howItWorks")}
            </button>
            <button 
              onClick={() => handleScroll("features")} 
              className={`hidden 2xl:inline-block ${getNavLinkClass("features")}`}
            >
              {t("landing.nav.features")}
            </button>
            <button 
              onClick={() => handleScroll("faq")} 
              className={getNavLinkClass("faq")}
            >
              {t("landing.nav.faq")}
            </button>
            <button 
              onClick={() => handleScroll("contact")} 
              className={getNavLinkClass("contact")}
            >
              {t("landing.nav.contact")}
            </button>
          </nav>

          {/* Right Actions: Preferences, Portals & 24/7 Helpline */}
          <div className="hidden sm:flex items-center gap-2 xl:gap-2.5 shrink-0 ml-3 lg:ml-6">
            <PreferenceControls />
            
            <div className="h-4 w-px bg-border/60 mx-0.5" />

            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => router.push("/forms")} 
              className="h-8 text-xs font-medium px-2.5 gap-1 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 transition-all shadow-none cursor-pointer"
            >
              <span>Partner Forms</span>
            </Button>

            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => router.push("/login")} 
              className="h-8 text-xs font-medium px-2.5 gap-1 border-border/80 hover:border-primary/50 hover:bg-primary/5 hover:text-primary transition-all shadow-none cursor-pointer"
            >
              <span>{t("landing.nav.portals")}</span>
              <ArrowRight className="h-3 w-3" />
            </Button>

            <a
              href="tel:+919800000000"
              className="group inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 text-xs font-semibold text-red-600 dark:text-red-400 transition-all hover:bg-red-600 hover:text-white hover:border-red-600 shadow-xs"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500 group-hover:bg-white"></span>
              </span>
              <PhoneCall className="h-3 w-3 transition-transform group-hover:scale-110" />
              <span className="whitespace-nowrap font-medium text-[11.5px]">
                {t("landing.nav.helpline")}
              </span>
            </a>
          </div>

          {/* Mobile Actions & Menu Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <PreferenceControls />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-border/80 bg-surface/60 text-foreground hover:bg-surface transition-colors cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="border-b border-border bg-background/95 backdrop-blur-xl px-4 py-4 shadow-xl lg:hidden animate-in slide-in-from-top-3 duration-200">
            <div className="flex flex-col gap-1">
              <button 
                onClick={() => handleScroll("home")} 
                className={getMobileNavLinkClass("home")}
              >
                {t("landing.nav.home")}
              </button>
              <button 
                onClick={() => handleScroll("services")} 
                className={`${getMobileNavLinkClass("services")} justify-between`}
              >
                <span>{t("landing.nav.services")}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  activeSection === "services" ? "bg-primary text-white" : "bg-primary/10 border border-primary/20 text-primary"
                }`}>
                  10 Services
                </span>
              </button>
              <button 
                onClick={() => handleScroll("app-download")} 
                className={getMobileNavLinkClass("app-download")}
              >
                {t("landing.nav.app")}
              </button>
              <button 
                onClick={() => handleScroll("how-it-works")} 
                className={getMobileNavLinkClass("how-it-works")}
              >
                {t("landing.nav.howItWorks")}
              </button>
              <button 
                onClick={() => handleScroll("features")} 
                className={getMobileNavLinkClass("features")}
              >
                {t("landing.nav.features")}
              </button>
              <button 
                onClick={() => handleScroll("faq")} 
                className={getMobileNavLinkClass("faq")}
              >
                {t("landing.nav.faq")}
              </button>
              <button 
                onClick={() => handleScroll("contact")} 
                className={getMobileNavLinkClass("contact")}
              >
                {t("landing.nav.contact")}
              </button>
              
              <div className="mt-3 pt-3 border-t border-border grid grid-cols-2 gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => router.push("/login")}
                  className="w-full text-xs h-9"
                >
                  {t("landing.nav.portals")}
                </Button>
                <a
                  href="tel:+919800000000"
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold py-2 transition-colors hover:bg-red-500 hover:text-white"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  <span>{t("landing.nav.helpline")}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Section 1: Hero Section */}
        <section id="home" className="relative flex flex-col items-center justify-between gap-12 pt-12 pb-20 lg:min-h-[calc(100vh-5rem)] lg:flex-row lg:py-16">
          
          {/* Ambient Background Glows */}
          <div className="pointer-events-none absolute -left-20 top-20 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="pointer-events-none absolute right-10 bottom-20 -z-10 h-80 w-80 rounded-full bg-success/10 blur-3xl" />

          {/* Left Text Column */}
          <div className="flex flex-col items-start text-left lg:max-w-2xl">
            
            {/* Pill Badges */}
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t("landing.hero.badge")}</span>
              <span className="text-primary/40">•</span>
              <span>{t("landing.hero.tagline")}</span>
            </div>
            
            {/* Title */}
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl lg:leading-tight">
              {t("landing.hero.title")}
            </h1>
            
            {/* Subtitle */}
            <p className="mt-5 text-lg leading-relaxed text-muted">
              {t("landing.hero.subtitle")}
            </p>

            {/* Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button size="lg" onClick={() => handleScroll("app-download")} className="shadow-md shadow-primary/20 font-bold">
                <Download className="h-4 w-4 mr-1.5" />
                {t("landing.hero.ctaApp")}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => handleScroll("services")}
                className="border-border hover:bg-surface"
              >
                {t("landing.hero.ctaServices")}
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => router.push("/forms")}
                className="border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
              >
                Doctor &amp; Partner Onboarding
              </Button>
              <Button
                size="lg"
                variant="ghost"
                onClick={() => router.push("/login")}
                className="text-muted hover:text-foreground"
              >
                {t("landing.hero.ctaPortals")} →
              </Button>
            </div>

            {/* 4 Stats */}
            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 border-t border-border/60 pt-6 w-full">
              <div>
                <p className="text-2xl font-extrabold text-foreground">10+</p>
                <p className="text-xs text-muted mt-0.5">{t("landing.hero.stats.services")}</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-primary">100%</p>
                <p className="text-xs text-muted mt-0.5">{t("landing.hero.stats.verified")}</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-red-600 dark:text-red-400">24/7</p>
                <p className="text-xs text-muted mt-0.5">{t("landing.hero.stats.response")}</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-foreground">500+</p>
                <p className="text-xs text-muted mt-0.5">{t("landing.hero.stats.partners")}</p>
              </div>
            </div>
          </div>

          {/* Right Visual: Clean Phone Mockup Displaying 10 App Services */}
          <div className="relative flex justify-center w-full max-w-sm lg:max-w-md">
            
            {/* Soft Ambient Backdrop Glow */}
            <div className="pointer-events-none absolute -inset-4 bg-gradient-to-tr from-primary/10 via-emerald-500/5 to-transparent rounded-[60px] blur-2xl -z-10" />

            {/* Phone Container */}
            <div className="relative mx-auto h-[530px] w-[270px] rounded-[44px] border-[7px] border-slate-900 bg-card shadow-2xl overflow-hidden ring-1 ring-border">
              
              {/* Dynamic Island / Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 h-5 w-28 bg-slate-900 rounded-b-2xl z-20 flex items-center justify-center">
                <div className="h-1.5 w-1.5 rounded-full bg-slate-700 ml-5" />
              </div>
              
              {/* Screen Content */}
              <div className="h-full w-full bg-surface p-4 pt-7 flex flex-col justify-between text-left text-xs">
                
                {/* App Status Header */}
                <div>
                  <div className="flex items-center justify-between border-b border-border/80 pb-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      <div className="flex h-5 w-5 items-center justify-center rounded-md bg-primary text-white text-[10px] font-bold">
                        +
                      </div>
                      <span className="font-bold text-[11px] text-foreground">MediHealth</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Live App
                    </span>
                  </div>

                  {/* App Search Bar */}
                  <div className="rounded-xl bg-card border border-border px-2.5 py-1.5 text-[10px] text-muted flex items-center gap-2 mb-3 shadow-xs">
                    <Search className="h-3 w-3 text-muted" />
                    <span>Search 10 healthcare services...</span>
                  </div>

                  {/* 10 Services Quick Grid Inside Phone */}
                  <div className="grid grid-cols-2 gap-1.5 mb-3">
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-2 text-left">
                      <Pill className="h-3.5 w-3.5 text-emerald-600 mb-1" />
                      <p className="font-bold text-[9px] text-foreground leading-tight">Medicine Delivery</p>
                      <p className="text-[7.5px] text-muted">Doorstep in 60m</p>
                    </div>

                    <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-2 text-left">
                      <Stethoscope className="h-3.5 w-3.5 text-blue-600 mb-1" />
                      <p className="font-bold text-[9px] text-foreground leading-tight">Doctor Consult</p>
                      <p className="text-[7.5px] text-muted">Chamber & Video</p>
                    </div>

                    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-2 text-left">
                      <Ambulance className="h-3.5 w-3.5 text-red-600 mb-1" />
                      <p className="font-bold text-[9px] text-red-600 leading-tight">24/7 Ambulance</p>
                      <p className="text-[7.5px] text-muted">SOS Live GPS</p>
                    </div>

                    <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-2 text-left">
                      <FlaskConical className="h-3.5 w-3.5 text-purple-600 mb-1" />
                      <p className="font-bold text-[9px] text-foreground leading-tight">Blood Test</p>
                      <p className="text-[7.5px] text-muted">Home Sample</p>
                    </div>
                  </div>

                  {/* Active SOS Tracker card inside app screen */}
                  <div className="rounded-xl border border-border bg-card p-2.5 shadow-xs">
                    <div className="flex items-center justify-between text-[9px]">
                      <span className="font-bold text-foreground flex items-center gap-1">
                        <span>🚑</span> Ambulance Booking
                      </span>
                      <span className="text-[8px] font-bold text-emerald-600 bg-emerald-500/10 px-1.5 py-0.2 rounded-md">Active</span>
                    </div>
                    <p className="text-[8px] text-muted mt-1">Driver dispatched • 12 mins away</p>
                  </div>
                </div>

                {/* Bottom App Navigation Bar inside mockup */}
                <div className="border-t border-border pt-2 flex justify-around text-[8px] font-semibold text-muted">
                  <span className="text-primary font-bold">Services</span>
                  <span>Bookings</span>
                  <span>Support</span>
                  <span>Profile</span>
                </div>

              </div>
            </div>
          </div>
        </section>

        {/* Emergency 24/7 Fast Triage Bar */}
        <section className="relative -mt-6 mb-16 z-20">
          <div className="rounded-2xl border border-red-500/20 bg-card/90 backdrop-blur-xl p-5 sm:p-6 shadow-xl shadow-red-500/5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500"></span>
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                  {t("landing.emergencyBar.badge")}
                </span>
              </div>
              <p className="text-xs text-muted">
                Immediate response teams active across urban and suburban zones
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Ambulance */}
              <div className="flex flex-col justify-between rounded-xl border border-red-500/15 bg-red-500/5 p-4 transition-all hover:bg-red-500/10 hover:border-red-500/30">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/15 text-red-600 dark:text-red-400">
                      <Ambulance className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full">
                      {t("landing.emergencyBar.ambulance.eta")}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-foreground">{t("landing.emergencyBar.ambulance.title")}</h4>
                  <p className="text-xs text-muted mt-0.5">ICU, Oxygen & Ventilator</p>
                </div>
                <button
                  onClick={() => handleScroll("app-download")}
                  className="mt-4 flex items-center justify-between text-xs font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  <span>{t("landing.emergencyBar.ambulance.action")}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Medicine */}
              <div className="flex flex-col justify-between rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4 transition-all hover:bg-emerald-500/10 hover:border-emerald-500/30">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <Pill className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      {t("landing.emergencyBar.medicine.desc")}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-foreground">{t("landing.emergencyBar.medicine.title")}</h4>
                  <p className="text-xs text-muted mt-0.5">Cold-Chain Delivery in 60m</p>
                </div>
                <button
                  onClick={() => handleScroll("services")}
                  className="mt-4 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <span>{t("landing.emergencyBar.medicine.action")}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Helpline */}
              <div className="flex flex-col justify-between rounded-xl border border-blue-500/15 bg-blue-500/5 p-4 transition-all hover:bg-blue-500/10 hover:border-blue-500/30">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400">
                      <PhoneCall className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
                      24/7 Live
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-foreground">{t("landing.emergencyBar.hotline.title")}</h4>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5">{t("landing.emergencyBar.hotline.number")}</p>
                </div>
                <a
                  href="tel:+919800000000"
                  className="mt-4 flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  <span>{t("landing.emergencyBar.hotline.action")}</span>
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>

              {/* Diagnostic Tests (20% Off) */}
              <div className="flex flex-col justify-between rounded-xl border border-purple-500/15 bg-purple-500/5 p-4 transition-all hover:bg-purple-500/10 hover:border-purple-500/30">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">
                      20% Discount
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-foreground">Diagnostic Tests</h4>
                  <p className="text-xs text-muted mt-0.5">Centers, Hospitals &amp; Nursing Homes</p>
                </div>
                <button
                  onClick={() => handleScroll("services")}
                  className="mt-4 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                >
                  <span>Browse 20%-Off Tests</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Healthcare Ecosystem Metrics */}
        <section className="mb-20">
          <div className="rounded-2xl border border-border/60 bg-surface/50 p-6 lg:p-8">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6 text-center">
              <div>
                <p className="text-2xl lg:text-3xl font-black tracking-tight text-foreground">{t("landing.trustMetrics.patients.val")}</p>
                <p className="text-xs text-muted mt-1">{t("landing.trustMetrics.patients.label")}</p>
              </div>
              <div>
                <p className="text-2xl lg:text-3xl font-black tracking-tight text-primary">{t("landing.trustMetrics.pharmacies.val")}</p>
                <p className="text-xs text-muted mt-1">{t("landing.trustMetrics.pharmacies.label")}</p>
              </div>
              <div>
                <p className="text-2xl lg:text-3xl font-black tracking-tight text-cyan-600 dark:text-cyan-400">{t("landing.trustMetrics.hospitals.val")}</p>
                <p className="text-xs text-muted mt-1">{t("landing.trustMetrics.hospitals.label")}</p>
              </div>
              <div>
                <p className="text-2xl lg:text-3xl font-black tracking-tight text-blue-600 dark:text-blue-400">{t("landing.trustMetrics.doctors.val")}</p>
                <p className="text-xs text-muted mt-1">{t("landing.trustMetrics.doctors.label")}</p>
              </div>
              <div>
                <p className="text-2xl lg:text-3xl font-black tracking-tight text-purple-600 dark:text-purple-400">{t("landing.trustMetrics.labs.val")}</p>
                <p className="text-xs text-muted mt-1">{t("landing.trustMetrics.labs.label")}</p>
              </div>
              <div>
                <p className="text-2xl lg:text-3xl font-black tracking-tight text-red-600 dark:text-red-400">{t("landing.trustMetrics.response.val")}</p>
                <p className="text-xs text-muted mt-1">{t("landing.trustMetrics.response.label")}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: 10 Core Healthcare Services (Under Mobile App - Informative Showcase) */}
        <section id="services" className="border-t border-border/40 py-20">
          
          {/* Header */}
          <div className="mb-12 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary mb-3">
              <Smartphone className="h-3.5 w-3.5" />
              <span>{t("landing.services.badge")}</span>
            </div>
            
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("landing.services.title")}
            </h2>
            
            <p className="mt-4 text-base text-muted leading-relaxed">
              {t("landing.services.subtitle")}
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-surface border border-border px-3.5 py-1.5 text-xs text-muted">
              <Check className="h-3.5 w-3.5 text-primary" />
              <span>{t("landing.services.infoNote")}</span>
            </div>
          </div>

          {/* Filter Tabs & Search Controls */}
          <div className="mb-10 flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2 justify-center md:justify-start w-full md:w-auto">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-primary text-white shadow-sm"
                    : "border border-border bg-card text-muted hover:text-foreground hover:bg-surface"
                }`}
              >
                {t("landing.services.filters.all")}
              </button>
              <button
                onClick={() => setSelectedCategory("emergency")}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedCategory === "emergency"
                    ? "bg-red-600 text-white shadow-sm"
                    : "border border-border bg-card text-muted hover:text-foreground hover:bg-surface"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-red-500" />
                {t("landing.services.filters.emergency")}
              </button>
              <button
                onClick={() => setSelectedCategory("consultation")}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === "consultation"
                    ? "bg-primary text-white shadow-sm"
                    : "border border-border bg-card text-muted hover:text-foreground hover:bg-surface"
                }`}
              >
                {t("landing.services.filters.consultation")}
              </button>
              <button
                onClick={() => setSelectedCategory("homecare")}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === "homecare"
                    ? "bg-primary text-white shadow-sm"
                    : "border border-border bg-card text-muted hover:text-foreground hover:bg-surface"
                }`}
              >
                {t("landing.services.filters.homecare")}
              </button>
              <button
                onClick={() => setSelectedCategory("pharmacy")}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === "pharmacy"
                    ? "bg-primary text-white shadow-sm"
                    : "border border-border bg-card text-muted hover:text-foreground hover:bg-surface"
                }`}
              >
                {t("landing.services.filters.pharmacy")}
              </button>
            </div>

            {/* Live Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                type="text"
                placeholder={t("landing.services.searchPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-border bg-card pl-9 pr-4 py-2 text-xs text-foreground placeholder:text-muted outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Informative 10 Services Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((srv, idx) => {
              const Icon = srv.icon;
              const title = t(`landing.services.items.${srv.key}.title`);
              const tag = t(`landing.services.items.${srv.key}.tag`);
              const desc = t(`landing.services.items.${srv.key}.desc`);

              return (
                <div
                  key={srv.key}
                  className={`flex flex-col justify-between rounded-2xl border bg-card p-6 transition-all duration-200 hover:shadow-md ${
                    srv.isEmergency
                      ? "border-red-500/30 hover:border-red-500/60"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div>
                    {/* Header with Icon and Tag */}
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${srv.accentBg} ${srv.iconColor}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex flex-col items-end">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${srv.badgeBg}`}>
                          {tag}
                        </span>
                        {srv.isEmergency && (
                          <span className="mt-1 flex items-center gap-1 text-[9px] font-bold text-red-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-ping" />
                            24/7 Active
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-bold text-foreground">
                      {title}
                    </h3>
                    
                    {/* Description */}
                    <p className="mt-2 text-xs text-muted leading-relaxed">
                      {desc}
                    </p>
                  </div>

                  {/* Card Bottom: In-App Indicator & Action */}
                  <div className="mt-6 border-t border-border/60 pt-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted">
                      <Smartphone className="h-3 w-3 text-primary" />
                      <span>{t("landing.services.appBadge")}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      {srv.isEmergency && (
                        <a
                          href="tel:+919800000000"
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 text-[11px] font-semibold transition-colors"
                        >
                          <PhoneCall className="h-3 w-3" />
                          <span>Call 24/7</span>
                        </a>
                      )}
                      <button
                        onClick={() => handleScroll("app-download")}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                      >
                        <span>{t("landing.services.getAppBtn")}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredServices.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center">
              <Search className="mx-auto h-8 w-8 text-muted mb-2" />
              <p className="text-sm font-semibold text-foreground">No services matched your query</p>
              <Button size="sm" variant="outline" className="mt-3" onClick={() => { setSelectedCategory("all"); setSearchQuery(""); }}>
                Reset Filters
              </Button>
            </div>
          )}
        </section>

        {/* Doctor Specialties Explorer Section */}
        <section id="specialties" className="border-t border-border/40 py-20">
          <div className="mb-12 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-3">
              <Stethoscope className="h-3.5 w-3.5" />
              <span>{t("landing.specialties.badge")}</span>
            </div>
            
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("landing.specialties.title")}
            </h2>
            
            <p className="mt-4 text-base text-muted leading-relaxed">
              {t("landing.specialties.subtitle")}
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-surface border border-border px-3.5 py-1.5 text-xs text-muted">
              <Clock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>{t("landing.specialties.chamberVideo")}</span>
            </div>
          </div>

          {/* Grid of 16 Specialties */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { key: "cardio", icon: Heart, color: "text-rose-600 dark:text-rose-400", bg: "bg-rose-500/10 border-rose-500/20" },
              { key: "pediatrics", icon: Users, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
              { key: "ortho", icon: HeartPulse, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
              { key: "gyne", icon: HeartHandshake, color: "text-pink-600 dark:text-pink-400", bg: "bg-pink-500/10 border-pink-500/20" },
              { key: "neuro", icon: Activity, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
              { key: "derma", icon: Sparkles, color: "text-teal-600 dark:text-teal-400", bg: "bg-teal-500/10 border-teal-500/20" },
              { key: "diabete", icon: FlaskConical, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
              { key: "general", icon: Stethoscope, color: "text-cyan-600 dark:text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/20" },
              { key: "pulmo", icon: Wind, color: "text-sky-600 dark:text-sky-400", bg: "bg-sky-500/10 border-sky-500/20" },
              { key: "nephro", icon: Droplets, color: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/20" },
              { key: "uro", icon: ShieldPlus, color: "text-violet-600 dark:text-violet-400", bg: "bg-violet-500/10 border-violet-500/20" },
              { key: "ophthal", icon: Eye, color: "text-teal-600 dark:text-teal-400", bg: "bg-teal-500/10 border-teal-500/20" },
              { key: "dental", icon: Smile, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
              { key: "onco", icon: Dna, color: "text-rose-600 dark:text-rose-400", bg: "bg-rose-500/10 border-rose-500/20" },
              { key: "psycho", icon: Brain, color: "text-fuchsia-600 dark:text-fuchsia-400", bg: "bg-fuchsia-500/10 border-fuchsia-500/20" },
              { key: "gastro", icon: Flame, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
            ].map((spec) => {
              const Icon = spec.icon;
              return (
                <div
                  key={spec.key}
                  className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card p-5 text-left transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${spec.bg} ${spec.color}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="text-[11px] font-semibold text-muted bg-surface border border-border px-2 py-0.5 rounded-md">
                        {t(`landing.specialties.items.${spec.key}.doctors`)}
                      </span>
                    </div>
                    
                    <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                      {t(`landing.specialties.items.${spec.key}.title`)}
                    </h3>
                    
                    <p className="mt-2 text-xs text-muted leading-relaxed">
                      {t(`landing.specialties.items.${spec.key}.desc`)}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-border/60 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-muted">Book Appointment</span>
                    <button
                      onClick={() => handleScroll("app-download")}
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary group-hover:translate-x-0.5 transition-transform cursor-pointer"
                    >
                      <span>In App</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Preventive Health Checkup Packages Section */}
        <section id="health-packages" className="border-t border-border/40 py-20">
          <div className="mb-12 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-3">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>{t("landing.healthPackages.badge")}</span>
            </div>
            
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("landing.healthPackages.title")}
            </h2>
            
            <p className="mt-4 text-base text-muted leading-relaxed">
              {t("landing.healthPackages.subtitle")}
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-surface border border-border px-3 py-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                {t("landing.healthPackages.nablCertified")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-surface border border-border px-3 py-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                {t("landing.healthPackages.freeCollection")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-surface border border-border px-3 py-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                {t("landing.healthPackages.fastReports")}
              </span>
            </div>
          </div>

          {/* Grid of 4 Health Packages */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { key: "fullBody", color: "emerald", border: "border-emerald-500/30", badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
              { key: "senior", color: "blue", border: "border-blue-500/30", badge: "bg-blue-500/10 text-blue-700 dark:text-blue-300" },
              { key: "diabetes", color: "purple", border: "border-purple-500/30", badge: "bg-purple-500/10 text-purple-700 dark:text-purple-300" },
              { key: "women", color: "pink", border: "border-pink-500/30", badge: "bg-pink-500/10 text-pink-700 dark:text-pink-300" },
            ].map((pkg) => (
              <div
                key={pkg.key}
                className={`relative flex flex-col justify-between rounded-2xl border bg-card p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${pkg.border}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${pkg.badge}`}>
                      {t(`landing.healthPackages.items.${pkg.key}.tag`)}
                    </span>
                    <span className="text-xs font-black text-foreground bg-surface border border-border px-2.5 py-0.5 rounded-md">
                      {t(`landing.healthPackages.items.${pkg.key}.testsCount`)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-foreground leading-snug">
                    {t(`landing.healthPackages.items.${pkg.key}.title`)}
                  </h3>

                  <p className="mt-2 text-xs text-muted leading-relaxed">
                    {t(`landing.healthPackages.items.${pkg.key}.desc`)}
                  </p>

                  <div className="mt-5 space-y-2 border-t border-border/60 pt-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Key Parameters Included:</p>
                    {[0, 1, 2, 3].map((idx) => {
                      const text = t(`landing.healthPackages.items.${pkg.key}.highlights.${idx}`);
                      if (!text || text.startsWith("landing.")) return null;
                      return (
                        <div key={idx} className="flex items-center gap-2 text-xs text-muted">
                          <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                          <span>{text}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border/60">
                  <Button
                    onClick={() => handleScroll("app-download")}
                    className="w-full text-xs font-bold gap-1.5 shadow-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{t("landing.healthPackages.bookPackage")}</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Flyer-Aligned Mobile App Banner */}
        <section id="app-download" className="my-16 rounded-3xl border border-border bg-card p-8 sm:p-12 shadow-xl relative overflow-hidden">
          
          {/* Subtle Accent Glow */}
          <div className="pointer-events-none absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            
            {/* Left Copy matching Flyer bottom */}
            <div className="flex flex-col items-start text-left lg:col-span-8">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-0.5 text-xs font-semibold text-primary mb-3">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t("landing.flyerBanner.badge")}</span>
              </div>
              
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl text-foreground">
                {t("landing.flyerBanner.headline")}
              </h2>
              
              <p className="mt-3 text-sm text-muted leading-relaxed max-w-2xl">
                {t("landing.flyerBanner.subHeadline")}
              </p>

              {/* Direct APK Download & App Store Badges */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={APK_DOWNLOAD_PATH}
                  download="MediHealth.apk"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-md shadow-primary/20 hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Android APK (51.3 MB)</span>
                </a>

                <a
                  href={APK_DOWNLOAD_PATH}
                  download="MediHealth.apk"
                  className="inline-flex items-center gap-3 rounded-xl border border-border bg-surface hover:bg-surface-hover px-4 py-2 text-foreground transition-colors cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5,3.06C5,3 5.06,2.94 5.14,2.95C5.81,3.01 17.55,11.83 18.06,12.23C18.15,12.3 18.15,12.44 18.06,12.5C17.55,12.91 5.81,21.73 5.14,21.79C5.06,21.8 5,21.74 5,21.68ZM3.5,4V20C3.5,20.45 3.82,20.81 4.25,20.87L11.5,12.75ZM12.75,11.5L20.15,4.78C20.45,4.5 20.48,4.04 20.2,3.75C19.92,3.45 19.46,3.42 19.17,3.7L12.25,10ZM12.25,14L19.17,20.3C19.46,20.58 19.92,20.55 20.2,20.25C20.48,19.96 20.45,19.5 20.15,19.22L12.75,12.5Z" />
                  </svg>
                  <div className="text-left">
                    <p className="text-[9px] uppercase tracking-wide text-muted">{t("landing.flyerBanner.getItOn")}</p>
                    <p className="text-xs font-bold -mt-0.5">{t("landing.flyerBanner.playStore")} (APK)</p>
                  </div>
                </a>

                <a
                  href="/app"
                  className="inline-flex items-center gap-3 rounded-xl border border-border bg-surface hover:bg-surface-hover px-4 py-2 text-foreground transition-colors cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.71,19.5C17.88,20.74 17,21.95 15.66,21.97C14.32,22 13.89,21.18 12.37,21.18C10.84,21.18 10.37,21.95 9.1,22C7.79,22.05 6.8,20.68 5.96,19.47C4.25,17 2.94,12.45 4.7,9.39C5.57,7.87 7.13,6.91 8.82,6.88C10.1,6.86 11.32,7.75 12.11,7.75C12.89,7.75 14.37,6.68 15.92,6.84C16.57,6.87 18.39,7.1 19.56,8.82C19.47,8.88 17.39,10.1 17.41,12.63C17.44,15.65 20.06,16.66 20.1,16.67C20.08,16.74 19.67,18.11 18.71,19.5M15.97,4.17C16.63,3.37 17.07,2.28 16.95,1C16,1.04 14.9,1.6 14.24,2.38C13.68,3.04 13.19,4.14 13.34,5.39C14.39,5.47 15.4,4.88 15.97,4.17Z" />
                  </svg>
                  <div className="text-left">
                    <p className="text-[9px] uppercase tracking-wide text-muted">{t("landing.flyerBanner.downloadOn")}</p>
                    <p className="text-xs font-bold -mt-0.5">{t("landing.flyerBanner.appStore")}</p>
                  </div>
                </a>
              </div>

              {/* Direct Contact Bar from Flyer */}
              <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-border pt-4 w-full text-xs">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-primary" />
                  <span className="text-muted">{t("landing.flyerBanner.phoneLabel")}:</span>
                  <a href="tel:+919800000000" className="font-bold text-foreground hover:underline">
                    {t("landing.flyerBanner.phoneValue")}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                  </svg>
                  <span className="text-muted">{t("landing.flyerBanner.websiteLabel")}:</span>
                  <span className="font-bold text-foreground">{t("landing.flyerBanner.websiteValue")}</span>
                </div>
              </div>
            </div>

            {/* Right Side: Scannable QR Code Card */}
            <div className="flex flex-col items-center justify-center lg:col-span-4 rounded-2xl bg-surface border border-border p-6 text-center">
              <ApkQrCode size={120} />
              <p className="text-xs font-semibold text-foreground mt-3">{t("landing.flyerBanner.qrLabel")}</p>
              <a
                href={APK_DOWNLOAD_PATH}
                download="MediHealth.apk"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline mt-1"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Direct APK Download</span>
              </a>
              <p className="text-[10px] text-muted mt-1">{t("landing.flyerBanner.compatible")}</p>
            </div>

          </div>
        </section>


        {/* Section 4: How Medi Health Works (3-Step Workflow) */}
        <section id="how-it-works" className="border-t border-border/40 py-20">
          <div className="mb-14 text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("landing.howItWorks.title")}
            </h2>
            <p className="mt-3 text-muted text-base">
              {t("landing.howItWorks.subtitle")}
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {/* Step 1 */}
            <div className="rounded-2xl border border-border bg-card p-6 text-left transition hover:border-primary/40 shadow-xs">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                {t("landing.howItWorks.step1.title")}
              </h3>
              <p className="mt-2 text-xs text-muted leading-relaxed">
                {t("landing.howItWorks.step1.desc")}
              </p>
            </div>

            {/* Step 2 */}
            <div className="rounded-2xl border border-border bg-card p-6 text-left transition hover:border-primary/40 shadow-xs">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <CalendarCheck className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                {t("landing.howItWorks.step2.title")}
              </h3>
              <p className="mt-2 text-xs text-muted leading-relaxed">
                {t("landing.howItWorks.step2.desc")}
              </p>
            </div>

            {/* Step 3 */}
            <div className="rounded-2xl border border-border bg-card p-6 text-left transition hover:border-primary/40 shadow-xs">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
                <HeartPulse className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                {t("landing.howItWorks.step3.title")}
              </h3>
              <p className="mt-2 text-xs text-muted leading-relaxed">
                {t("landing.howItWorks.step3.desc")}
              </p>
            </div>
          </div>
        </section>


        {/* Section 5: Mobile App Roles (Customer vs Delivery Modes) */}
        <section className="border-t border-border/40 py-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            
            {/* Left Column: Role Details */}
            <div className="flex flex-col items-start text-left lg:col-span-7">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-0.5 text-xs font-semibold text-primary mb-3">
                {t("landing.app.nav")}
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {t("landing.app.title")}
              </h2>
              <p className="mt-3 text-base text-muted leading-relaxed max-w-2xl">
                {t("landing.app.subtitle")}
              </p>

              {/* Role Toggle Cards */}
              <div className="mt-8 grid gap-4 w-full sm:grid-cols-2">
                <button
                  onClick={() => setActiveAppMode("customer")}
                  className={`flex flex-col items-start p-4 rounded-xl border text-left transition cursor-pointer ${
                    activeAppMode === "customer"
                      ? "bg-primary/5 border-primary shadow-xs"
                      : "bg-card border-border hover:bg-surface"
                  }`}
                >
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    activeAppMode === "customer" ? "bg-primary text-white" : "bg-surface text-muted"
                  }`}>
                    {t("landing.app.features.customer.label")}
                  </span>
                  <h4 className="font-bold mt-2 text-foreground text-sm">
                    {t("landing.app.features.customer.title")}
                  </h4>
                  <p className="text-xs text-muted mt-1 leading-normal">
                    {t("landing.app.features.customer.desc")}
                  </p>
                </button>

                <button
                  onClick={() => setActiveAppMode("delivery")}
                  className={`flex flex-col items-start p-4 rounded-xl border text-left transition cursor-pointer ${
                    activeAppMode === "delivery"
                      ? "bg-primary/5 border-primary shadow-xs"
                      : "bg-card border-border hover:bg-surface"
                  }`}
                >
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    activeAppMode === "delivery" ? "bg-primary text-white" : "bg-surface text-muted"
                  }`}>
                    {t("landing.app.features.delivery.label")}
                  </span>
                  <h4 className="font-bold mt-2 text-foreground text-sm">
                    {t("landing.app.features.delivery.title")}
                  </h4>
                  <p className="text-xs text-muted mt-1 leading-normal">
                    {t("landing.app.features.delivery.desc")}
                  </p>
                </button>
              </div>

              <div className="mt-6">
                <Button onClick={() => handleScroll("app-download")}>
                  {t("landing.hero.ctaApp")}
                </Button>
              </div>
            </div>

            {/* Right Column: Mini Interactive Screen */}
            <div className="flex justify-center lg:col-span-5">
              <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-5 shadow-lg text-left">
                <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-primary" />
                    <span className="font-bold text-xs">
                      {activeAppMode === "customer" ? t("landing.app.features.customer.title") : t("landing.app.features.delivery.title")}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-muted">{t("landing.app.preview.badge")}</span>
                </div>

                {activeAppMode === "customer" ? (
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl border border-border bg-surface p-3">
                      <p className="font-semibold text-foreground">{t("landing.app.preview.customer.item1Title")}</p>
                      <p className="text-[11px] text-muted mt-0.5">{t("landing.app.preview.customer.item1Desc")}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-surface p-3">
                      <p className="font-semibold text-foreground">{t("landing.app.preview.customer.item2Title")}</p>
                      <p className="text-[11px] text-muted mt-0.5">{t("landing.app.preview.customer.item2Desc")}</p>
                    </div>
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 text-emerald-700 dark:text-emerald-300">
                      <p className="font-semibold">{t("landing.app.preview.customer.item3Title")}</p>
                      <p className="text-[11px] opacity-90 mt-0.5">{t("landing.app.preview.customer.item3Desc")}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl border border-border bg-surface p-3">
                      <p className="font-semibold text-foreground">{t("landing.app.preview.delivery.item1Title")}</p>
                      <p className="text-[11px] text-muted mt-0.5">{t("landing.app.preview.delivery.item1Desc")}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-surface p-3">
                      <p className="font-semibold text-foreground">{t("landing.app.preview.delivery.item2Title")}</p>
                      <p className="text-[11px] text-muted mt-0.5">{t("landing.app.preview.delivery.item2Desc")}</p>
                    </div>
                    <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-3 text-blue-700 dark:text-blue-300">
                      <p className="font-semibold">{t("landing.app.preview.delivery.item3Title")}</p>
                      <p className="text-[11px] opacity-90 mt-0.5">{t("landing.app.preview.delivery.item3Desc")}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </section>


        {/* Section 6: B2B Enterprise & Marg ERP Integration */}
        <section id="features" className="border-t border-border/40 py-20">
          <div className="mb-14 text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("landing.features.title")}
            </h2>
            <p className="mt-3 text-muted text-base">
              {t("landing.features.subtitle")}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Feature 1: Marg ERP */}
            <div className="rounded-2xl border border-border bg-card p-6 transition hover:border-primary/40 shadow-xs">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Server className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-foreground">{t("landing.features.marg.title")}</h4>
              <p className="mt-2 text-xs text-muted leading-relaxed">{t("landing.features.marg.desc")}</p>
            </div>

            {/* Feature 2: Rx Oversight */}
            <div className="rounded-2xl border border-border bg-card p-6 transition hover:border-primary/40 shadow-xs">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-foreground">{t("landing.features.rx.title")}</h4>
              <p className="mt-2 text-xs text-muted leading-relaxed">{t("landing.features.rx.desc")}</p>
            </div>

            {/* Feature 3: Smart Logistics */}
            <div className="rounded-2xl border border-border bg-card p-6 transition hover:border-primary/40 shadow-xs">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Truck className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-foreground">{t("landing.features.delivery.title")}</h4>
              <p className="mt-2 text-xs text-muted leading-relaxed">{t("landing.features.delivery.desc")}</p>
            </div>

            {/* Feature 4: Store Insights */}
            <div className="rounded-2xl border border-border bg-card p-6 transition hover:border-primary/40 shadow-xs">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-foreground">{t("landing.features.analytics.title")}</h4>
              <p className="mt-2 text-xs text-muted leading-relaxed">{t("landing.features.analytics.desc")}</p>
            </div>
          </div>
        </section>


        {/* Section 7: About Us */}
        <section id="about" className="border-t border-border/40 py-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Left Content */}
            <div className="flex flex-col items-start text-left">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {t("landing.about.title")}
              </h2>
              <p className="mt-2 text-base font-semibold text-primary">
                {t("landing.about.subtitle")}
              </p>
              
              <p className="mt-5 leading-relaxed text-muted text-sm">
                {t("landing.about.desc1")}
              </p>
              <p className="mt-3 leading-relaxed text-muted text-sm">
                {t("landing.about.desc2")}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button variant="outline" onClick={() => router.push("/about")}>
                  {t("landing.about.learnMore")}
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
                <Button onClick={() => handleScroll("app-download")}>
                  {t("landing.hero.ctaApp")}
                </Button>
              </div>
            </div>

            {/* Right Side Stats Panel */}
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground">500+</p>
                  <p className="text-xs text-muted">{t("landing.about.statStores")}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground">1.2M+</p>
                  <p className="text-xs text-muted">{t("landing.about.statOrders")}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground">99.98%</p>
                  <p className="text-xs text-muted">{t("landing.about.statUptime")}</p>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* Section 8: Why Choose Medi Health? */}
        <section id="why-us" className="border-t border-border/40 py-20">
          <div className="mb-14 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-xs font-semibold text-primary mb-3">
              <Award className="h-3.5 w-3.5" />
              <span>{t("landing.whyChooseUs.badge")}</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("landing.whyChooseUs.title")}
            </h2>
            <p className="mt-3 text-muted text-base leading-relaxed">
              {t("landing.whyChooseUs.subtitle")}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-7xl mx-auto">
            {/* Feature 1: Marg ERP Sync */}
            <div className="relative rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:border-teal-500/40 hover:shadow-md group text-left">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-transform">
                <Server className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                {t("landing.whyChooseUs.features.sync.title")}
              </h3>
              <p className="mt-2.5 text-xs text-muted leading-relaxed">
                {t("landing.whyChooseUs.features.sync.desc")}
              </p>
            </div>

            {/* Feature 2: Rapid 24/7 Dispatch */}
            <div className="relative rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:border-rose-500/40 hover:shadow-md group text-left">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 group-hover:scale-105 transition-transform">
                <Ambulance className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-foreground group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                {t("landing.whyChooseUs.features.rapid.title")}
              </h3>
              <p className="mt-2.5 text-xs text-muted leading-relaxed">
                {t("landing.whyChooseUs.features.rapid.desc")}
              </p>
            </div>

            {/* Feature 3: 100% Vetted Personnel */}
            <div className="relative rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:border-blue-500/40 hover:shadow-md group text-left">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {t("landing.whyChooseUs.features.verified.title")}
              </h3>
              <p className="mt-2.5 text-xs text-muted leading-relaxed">
                {t("landing.whyChooseUs.features.verified.desc")}
              </p>
            </div>

            {/* Feature 4: Digital Health Vault */}
            <div className="relative rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:border-emerald-500/40 hover:shadow-md group text-left">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {t("landing.whyChooseUs.features.vault.title")}
              </h3>
              <p className="mt-2.5 text-xs text-muted leading-relaxed">
                {t("landing.whyChooseUs.features.vault.desc")}
              </p>
            </div>
          </div>
        </section>


        {/* Section 9: Verified Patient & Family Testimonials */}
        <section id="testimonials" className="border-t border-border/40 py-20">
          <div className="mb-14 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/5 px-3.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400 mb-3">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              <span>{t("landing.testimonials.badge")}</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("landing.testimonials.title")}
            </h2>
            <p className="mt-3 text-muted text-base leading-relaxed">
              {t("landing.testimonials.subtitle")}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 max-w-6xl mx-auto">
            {([0, 1, 2, 3] as const).map((idx) => {
              const name = t(`landing.testimonials.items.${idx}.name`);
              const location = t(`landing.testimonials.items.${idx}.location`);
              const service = t(`landing.testimonials.items.${idx}.service`);
              const quote = t(`landing.testimonials.items.${idx}.quote`);
              return (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-xs hover:border-primary/40 hover:shadow-md transition-all text-left"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: 5 }).map((_, s) => (
                          <Star key={s} className="h-4 w-4 fill-amber-500 text-amber-500" />
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                        <CheckCircle2 className="h-3 w-3" />
                        {t("landing.testimonials.verifiedPatient")}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed italic">
                      &ldquo;{quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4">
                    <div>
                      <p className="font-bold text-sm text-foreground">{name}</p>
                      <p className="text-xs text-muted">{location}</p>
                    </div>
                    <span className="text-xs font-medium text-primary bg-primary/5 px-2.5 py-1 rounded-lg border border-primary/10">
                      {service}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>


        {/* Section 10: Frequently Asked Questions */}
        <section id="faq" className="border-t border-border/40 py-20">
          <div className="mb-10 text-center max-w-3xl mx-auto">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary mb-3">
              <HelpCircle className="h-5 w-5" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("landing.faq.title")}
            </h2>
            <p className="mt-3 text-muted text-sm sm:text-base leading-relaxed">
              {t("landing.faq.subtitle")}
            </p>
          </div>

          {/* FAQ Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8 max-w-2xl mx-auto">
            {(["all", "services", "pharmacy", "emergency"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setFaqCategory(cat);
                  setOpenFaq(null);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  faqCategory === cat
                    ? "bg-primary text-white shadow-xs"
                    : "bg-surface border border-border text-muted hover:text-foreground hover:border-primary/30"
                }`}
              >
                {t(`landing.faq.categories.${cat}`)}
              </button>
            ))}
          </div>

          {/* Accordion Questions */}
          <div className="max-w-3xl mx-auto space-y-3 text-left">
            {faqQuestions.map(({ num }) => {
              const isExpanded = openFaq === num;
              return (
                <div
                  key={num}
                  className="rounded-xl border border-border bg-card overflow-hidden transition hover:border-primary/40 shadow-xs"
                >
                  <button
                    onClick={() => toggleFaq(num)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-bold text-sm text-foreground hover:bg-surface transition-colors cursor-pointer"
                  >
                    <span className="pr-4">{t(`landing.faq.q${num}`)}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-primary shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted shrink-0" />
                    )}
                  </button>
                  
                  <div
                    className={`transition-all duration-200 ease-in-out overflow-hidden ${
                      isExpanded ? "max-h-[260px] opacity-100 border-t border-border/50" : "max-h-0 opacity-0"
                    }`}
                  >
                    <p className="p-4 sm:p-5 text-xs text-muted leading-relaxed">
                      {t(`landing.faq.a${num}`)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>


        {/* High-Conversion CTA Banner */}
        <section className="my-10 rounded-3xl border border-primary/20 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-blue-500/10 p-8 sm:p-12 text-center max-w-5xl mx-auto shadow-sm relative overflow-hidden">
          <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {t("landing.ctaBanner.title")}
          </h3>
          <p className="mt-3 text-muted text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {t("landing.ctaBanner.subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button onClick={() => router.push("/register")}>
              {t("landing.ctaBanner.ctaRegister")}
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
            <Button variant="outline" onClick={() => handleScroll("contact")}>
              <PhoneCall className="h-4 w-4 mr-1.5 text-primary" />
              {t("landing.ctaBanner.ctaContact")}
            </Button>
          </div>
        </section>


        {/* Section 9: Contact Us */}
        <section id="contact" className="border-t border-border/40 py-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            {/* Left Info Column */}
            <div className="flex flex-col items-start text-left lg:col-span-5">
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {t("landing.contact.title")}
              </h2>
              <p className="mt-3 text-muted text-sm leading-relaxed">
                {t("landing.contact.subtitle")}
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-xs">
                    <PhoneCall className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted">{t("landing.contact.phone")}</p>
                    <p className="text-sm font-bold text-foreground">+91 98000 00000 / 1800-MEDI-CARE</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-xs">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted">{t("landing.contact.emailSupport")}</p>
                    <p className="text-sm font-medium text-foreground">support@medihealth.co.in</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-xs">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted">{t("landing.contact.address")}</p>
                    <p className="text-sm font-medium text-foreground">Medi Health Plaza, Sector V, Kolkata, West Bengal</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 w-full border-t border-border/40 pt-6">
                <Button variant="outline" className="w-full sm:w-auto" onClick={() => router.push("/contact")}>
                  {t("landing.contact.visitSupport")}
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>

            {/* Right Contact Form Card Column */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
                {submitStatus === "success" && (
                  <div className="mb-6 flex items-start gap-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-left text-emerald-600 dark:text-emerald-400">
                    <Check className="h-5 w-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-sm">{t("landing.contact.sentSuccess")}</p>
                      <p className="text-xs opacity-90 mt-0.5">{t("landing.contact.success")}</p>
                    </div>
                  </div>
                )}

                {submitStatus === "error" && (
                  <div className="mb-6 flex items-start gap-3 rounded-xl bg-red-500/10 border border-red-500/30 p-4 text-left text-red-600 dark:text-red-400">
                    <X className="h-5 w-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-sm">{t("landing.contact.formError")}</p>
                      <p className="text-xs opacity-90 mt-0.5">{t("landing.contact.error")}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="space-y-4 text-left">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-muted">
                      {t("landing.contact.name")}
                    </label>
                    <Input
                      id="contact-name"
                      placeholder="Anirban Roy"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-muted">
                      {t("landing.contact.email")}
                    </label>
                    <Input
                      id="contact-email"
                      type="email"
                      placeholder="user@example.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-muted">
                      {t("landing.contact.message")}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      placeholder="How can Medi Health assist your healthcare needs?"
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full rounded-xl border border-border bg-surface p-3 text-sm text-foreground placeholder:text-muted outline-none transition focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20"
                      required
                    />
                  </div>

                  <Button type="submit" className="w-full font-bold" loading={isSubmitting}>
                    {isSubmitting ? t("landing.contact.sending") : t("landing.contact.send")}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer Section */}
      <footer className="border-t border-border/40 bg-card py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center sm:text-left">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            
            {/* Brand in Footer */}
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14h-2v-4H6v-2h4V7h2v4h4v2h-4v4z" />
                </svg>
              </div>
              <div>
                <span className="font-bold text-foreground">{t("brand.name")}</span>
                <p className="text-[10px] text-muted -mt-0.5">
                  {t("brand.tagline")}
                </p>
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex flex-wrap justify-center gap-6 text-xs text-muted">
              <button onClick={() => handleScroll("home")} className="hover:text-primary transition-colors cursor-pointer">{t("landing.nav.home")}</button>
              <button onClick={() => handleScroll("services")} className="hover:text-primary transition-colors cursor-pointer font-semibold text-foreground">{t("landing.nav.services")}</button>
              <button onClick={() => handleScroll("app-download")} className="hover:text-primary transition-colors cursor-pointer">{t("landing.nav.app")}</button>
              <button onClick={() => router.push("/login")} className="hover:text-primary transition-colors cursor-pointer">{t("landing.nav.portals")}</button>
              <button onClick={() => router.push("/about")} className="hover:text-primary transition-colors cursor-pointer">{t("landing.nav.about")}</button>
              <button onClick={() => router.push("/contact")} className="hover:text-primary transition-colors cursor-pointer">{t("landing.nav.contact")}</button>
            </div>
          </div>

          <div className="mt-8 border-t border-border/50 pt-8 flex flex-col items-center justify-between gap-4 text-xs text-muted sm:flex-row">
            <p>&copy; {new Date().getFullYear()} Medi Health ({t("landing.flyerBanner.websiteValue")}). {t("landing.footer.allRights")}</p>
            <div className="flex gap-4">
              <span className="text-foreground font-medium">{t("landing.flyerBanner.phoneLabel")}: {t("landing.flyerBanner.phoneValue")}</span>
              <a href="#" className="hover:text-foreground transition-colors">{t("landing.footer.privacy")}</a>
              <a href="#" className="hover:text-foreground transition-colors">{t("landing.footer.terms")}</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
