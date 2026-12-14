"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Phone, Lock, Store, MapPin, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "sonner";
import { Button, Input } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";
import { httpClient } from "@/lib/http-client";
import { useAuthStore } from "@/store/auth.store";

const optionalMinString = (min: number, message: string) =>
  yup
    .string()
    .transform((value) => (typeof value === "string" && value.trim() === "" ? undefined : value?.trim()))
    .min(min, message)
    .optional();

// Onboarding Validation Schema
const registerSchema = yup.object().shape({
  name: yup.string().min(3, "Name must be at least 3 characters").required("Owner's name is required"),
  email: yup.string().email("Invalid email format").required("Email is required"),
  phone: yup.string().min(10, "Phone number must be at least 10 digits").required("Phone number is required"),
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  storeName: yup.string().min(3, "Store name must be at least 3 characters").required("Pharmacy name is required"),
  address: yup.string().min(5, "Address must be at least 5 characters").required("Store address is required"),
  license: optionalMinString(5, "License number must be at least 5 characters"),
  gst: optionalMinString(15, "GST number must be at least 15 characters"),
});

type RegisterFormData = yup.InferType<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // React Hook Form Configuration
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsSubmitting(true);
    try {
      const res = await httpClient.post<{
        accessToken: string;
        user: { id: string; firstName: string; email: string; roles: string[] };
        store: { id: string; name: string; status: string; city: string };
      }>("/auth/pharmacy/register", {
        ownerName: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        storeName: data.storeName,
        address: data.address,
        licenseNumber: data.license || undefined,
        gstNumber: data.gst || undefined,
        city: "Kolkata",
        state: "West Bengal",
      });

      setAuth(
        {
          id: res.data.user.id,
          name: data.name,
          email: data.email,
          role: "merchant",
          pharmacyName: res.data.store.name,
          pharmacyLocation: res.data.store.city,
          pharmacyStatus: "offline",
          storeId: res.data.store.id,
          storeStatus: res.data.store.status,
        },
        res.data.accessToken,
      );
      toast.success("Pharmacy registered! Log in & upload your verification documents.");
      setIsSuccess(true);
    } catch {
      // handled by httpClient interceptor
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8 animate-in fade-in zoom-in-95 duration-200">

      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-success text-white shadow-md shadow-success/20">
          <Store className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
          {t("register.title")}
        </h2>
        <p className="mt-1.5 text-xs text-muted max-w-md mx-auto">
          {t("register.subtitle")}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-left">

        {/* Row 1: Owner Details header */}
        <div>
          <h3 className="text-xs font-bold text-primary uppercase tracking-wider mb-3.5 border-b border-border pb-1">
            {t("register.ownerHeader")}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-xs font-medium text-muted">
                {t("register.nameLabel")}
              </label>
              <Input
                id="reg-name"
                placeholder="John Doe"
                leftIcon={<User className="h-4 w-4" />}
                {...register("name")}
              />
              {errors.name && (
                <span className="text-[10px] text-danger mt-1 block flex items-center gap-1 font-semibold">
                  <AlertCircle className="h-3 w-3" />
                  {errors.name.message}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-xs font-medium text-muted">
                {t("register.emailLabel")}
              </label>
              <Input
                id="reg-email"
                type="email"
                placeholder="john@pharmacy.com"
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
              <label htmlFor="reg-phone" className="mb-1.5 block text-xs font-medium text-muted">
                {t("register.phoneLabel")}
              </label>
              <Input
                id="reg-phone"
                type="tel"
                placeholder="9876543210"
                leftIcon={<Phone className="h-4 w-4" />}
                {...register("phone")}
              />
              {errors.phone && (
                <span className="text-[10px] text-danger mt-1 block flex items-center gap-1 font-semibold">
                  <AlertCircle className="h-3 w-3" />
                  {errors.phone.message}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="reg-password" className="mb-1.5 block text-xs font-medium text-muted">
                {t("register.passwordLabel")}
              </label>
              <Input
                id="reg-password"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="h-4 w-4" />}
                {...register("password")}
              />
              {errors.password && (
                <span className="text-[10px] text-danger mt-1 block flex items-center gap-1 font-semibold">
                  <AlertCircle className="h-3 w-3" />
                  {errors.password.message}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Pharmacy Details header */}
        <div>
          <h3 className="text-xs font-bold text-success uppercase tracking-wider mb-3.5 border-b border-border pb-1">
            {t("register.pharmacyHeader")}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="reg-storename" className="mb-1.5 block text-xs font-medium text-muted">
                {t("register.storeNameLabel")}
              </label>
              <Input
                id="reg-storename"
                placeholder="Apollo Pharmacy #4"
                leftIcon={<Store className="h-4 w-4" />}
                {...register("storeName")}
              />
              {errors.storeName && (
                <span className="text-[10px] text-danger mt-1 block flex items-center gap-1 font-semibold">
                  <AlertCircle className="h-3 w-3" />
                  {errors.storeName.message}
                </span>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="reg-address" className="mb-1.5 block text-xs font-medium text-muted">
                {t("register.addressLabel")}
              </label>
              <Input
                id="reg-address"
                placeholder="Plot 10, Salt Lake Sector V, Kolkata"
                leftIcon={<MapPin className="h-4 w-4" />}
                {...register("address")}
              />
              {errors.address && (
                <span className="text-[10px] text-danger mt-1 block flex items-center gap-1 font-semibold">
                  <AlertCircle className="h-3 w-3" />
                  {errors.address.message}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="reg-license" className="mb-1.5 block text-xs font-medium text-muted">
                {t("register.licenseLabel")}
                {/* <span className="text-[11px] font-normal text-muted/75">({t("register.optionalTag")})</span> */}
              </label>
              <Input
                id="reg-license"
                placeholder="DL-2049/20B"
                leftIcon={<FileText className="h-4 w-4" />}
                {...register("license")}
              />
              {errors.license && (
                <span className="text-[10px] text-danger mt-1 block flex items-center gap-1 font-semibold">
                  <AlertCircle className="h-3 w-3" />
                  {errors.license.message}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="reg-gst" className="mb-1.5 block text-xs font-medium text-muted">
                {t("register.gstLabel")}
                {/* <span className="text-[11px] font-normal text-muted/75">({t("register.optionalTag")})</span> */}
              </label>
              <Input
                id="reg-gst"
                placeholder="19AAAAA1111A1Z1"
                leftIcon={<FileText className="h-4 w-4" />}
                {...register("gst")}
              />
              {errors.gst && (
                <span className="text-[10px] text-danger mt-1 block flex items-center gap-1 font-semibold">
                  <AlertCircle className="h-3 w-3" />
                  {errors.gst.message}
                </span>
              )}
            </div>
          </div>
        </div>

        <Button type="submit" variant="success" className="w-full mt-4" loading={isSubmitting}>
          {isSubmitting ? t("register.submitting") : t("register.submit")}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted">
        {t("register.hasAccount")}{" "}
        <button
          onClick={() => router.push("/login")}
          className="font-bold text-primary hover:underline cursor-pointer"
        >
          {t("register.loginLink")}
        </button>
      </p>

      {/* Redirection / Review Success Modal Overlay */}
      {isSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl text-center animate-in zoom-in-95 duration-200">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-success/15 text-success">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h3 className="text-xl font-bold text-foreground">
              {t("register.successTitle")}
            </h3>

            <p className="mt-3 text-xs leading-relaxed text-muted">
              {t("register.successDesc")}
            </p>

            <Button className="mt-6 w-full shadow-md shadow-primary/10" onClick={() => router.push("/merchant/dashboard")}>
              Upload Verification Documents
            </Button>
          </div>
        </div>
      )}

    </div>
  );
}
