"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, Mail, AlertCircle, Building2, Store } from "lucide-react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "sonner";
import { Button, Input } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/store/auth.store";
import { useUiStore } from "@/store/ui.store";
import { httpClient } from "@/lib/http-client";

// Yup Validation Schema
const loginSchema = yup.object().shape({
  email: yup.string().email("Invalid email format").required("Email is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
});

type LoginFormData = yup.InferType<typeof loginSchema>;

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const setNotificationsCount = useUiStore((s) => s.setNotificationsCount);
  const { t } = useTranslation();

  const [isSubmitting, setIsSubmitting] = useState(false);

  // React Hook Form Configuration
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Demo user data matching seeded backend accounts
  const demoUsers = {
    super_admin: {
      id: "admin-1",
      name: "MediHealth SuperAdmin",
      email: "admin@medihealth.co.in",
      role: "super_admin" as const,
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Admin",
    },
    merchant: {
      id: "merchant-1",
      name: "Maa Tara Pharmacist",
      email: "merchant@medihealth.co.in",
      role: "merchant" as const,
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh",
      pharmacyName: "M/S Maa Tara Pharmacy",
      pharmacyLocation: "Kolkata, West Bengal",
      pharmacyStatus: "online" as const,
    }
  };

  // Auto-fill based on query parameters (or default to admin) on load
  useEffect(() => {
    const roleParam = searchParams.get("role");
    if (roleParam === "merchant") {
      setValue("email", "merchant@medihealth.co.in");
      setValue("password", "admin123");
    } else {
      setValue("email", "admin@medihealth.co.in");
      setValue("password", "admin123");
    }
  }, [searchParams, setValue]);

  const handleAutofill = (selectedRole: "super_admin" | "merchant") => {
    if (selectedRole === "super_admin") {
      setValue("email", "admin@medihealth.co.in");
      setValue("password", "admin123");
      toast.info("Prefilled Super Admin credentials");
    } else {
      setValue("email", "merchant@medihealth.co.in");
      setValue("password", "admin123");
      toast.info("Prefilled Partner Pharmacy credentials");
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    try {
      const res = await httpClient.post<{
        accessToken: string;
        user: {
          id: string;
          firstName: string;
          lastName?: string;
          email?: string;
          roles: string[];
          store?: { id: string; name: string; status: string; city?: string } | null;
        };
      }>("/auth/login", {
        email: data.email,
        password: data.password,
      });

      const { accessToken, user } = res.data;
      const roles = user.roles || [];
      const isAdmin = roles.includes("ADMIN");
      const isMerchant = roles.includes("MERCHANT");

      if (!isAdmin && !isMerchant) {
        toast.error("Access denied: Use the mobile app for Customer accounts.");
        return;
      }

      const mappedRole = isAdmin ? ("super_admin" as const) : ("merchant" as const);

      setAuth(
        {
          id: user.id,
          name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || (isMerchant ? "Partner Pharmacy" : "Admin User"),
          email: user.email || data.email,
          role: mappedRole,
          pharmacyName: user.store?.name,
          pharmacyLocation: user.store?.city,
          pharmacyStatus: user.store?.status === "APPROVED" || user.store?.status === "VERIFIED" ? "online" : "offline",
          storeId: user.store?.id,
          storeStatus: user.store?.status,
        },
        accessToken,
      );
      setNotificationsCount(5);
      toast.success(isAdmin ? "Welcome back, Super Admin!" : "Logged in to Pharmacy Portal!");
      router.push(isAdmin ? "/admin/dashboard" : "/merchant/dashboard");
    } catch {
      toast.error(t("login.errorWrong"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8 animate-in fade-in zoom-in-95 duration-200">

      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/25">
          <KeyRound className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
          {t("login.title")}
        </h2>
        <p className="mt-1.5 text-xs text-muted">
          {t("login.subtitle")}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-muted">
            {t("login.emailLabel")}
          </label>
          <Input
            id="login-email"
            type="email"
            placeholder="name@example.com"
            leftIcon={<Mail className="h-4 w-4" />}
            {...register("email")}
          />
          {errors.email && (
            <span className="text-[10px] text-danger mt-1 block flex items-center gap-1 font-semibold">
              <AlertCircle className="h-3 w-3" />
              {errors.email.message}
            </span>
          )}
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="login-password" className="block text-xs font-medium text-muted">
              {t("login.passwordLabel")}
            </label>
            <button
              type="button"
              onClick={() => router.push("/forgot-password")}
              className="text-xs text-primary hover:underline cursor-pointer font-bold"
            >
              Forgot Password?
            </button>
          </div>
          <Input
            id="login-password"
            type="password"
            placeholder="••••••••"
            leftIcon={<KeyRound className="h-4 w-4" />}
            {...register("password")}
          />
          {errors.password && (
            <span className="text-[10px] text-danger mt-1 block flex items-center gap-1 font-semibold">
              <AlertCircle className="h-3 w-3" />
              {errors.password.message}
            </span>
          )}
        </div>

        <Button type="submit" className="w-full mt-2" loading={isSubmitting}>
          {isSubmitting ? t("login.submitting") : t("login.submit")}
        </Button>
      </form>

      {/* Autofill Demo Credentials Helpers */}
      <div className="mt-6 pt-5 border-t border-border/60 text-left">
        <span className="text-[10px] font-bold text-muted uppercase tracking-wider block mb-2.5">
          Autofill Demo Accounts
        </span>
        <div className="grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => handleAutofill("super_admin")}
            className="flex flex-col items-start p-2.5 rounded-xl border border-border bg-surface/30 hover:bg-surface text-[10px] text-left transition cursor-pointer font-sans"
          >
            <span className="font-bold text-primary flex items-center gap-1">
              <Building2 className="h-3 w-3" /> Admin Portal
            </span>
            <span className="text-[9px] text-muted mt-0.5 font-mono truncate w-full">admin@medihealth.co.in</span>
          </button>

          <button
            type="button"
            onClick={() => handleAutofill("merchant")}
            className="flex flex-col items-start p-2.5 rounded-xl border border-border bg-surface/30 hover:bg-surface text-[10px] text-left transition cursor-pointer font-sans"
          >
            <span className="font-bold text-success flex items-center gap-1">
              <Store className="h-3 w-3" /> Store Portal
            </span>
            <span className="text-[9px] text-muted mt-0.5 font-mono truncate w-full">merchant@medihealth.co.in</span>
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        {t("login.noAccount")}{" "}
        <button
          onClick={() => router.push("/register")}
          className="font-bold text-primary hover:underline cursor-pointer"
        >
          {t("login.registerLink")}
        </button>
      </p>

    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="text-sm font-semibold text-muted text-center py-8">Loading auth components...</div>
    }>
      <LoginFormContent />
    </Suspense>
  );
}
