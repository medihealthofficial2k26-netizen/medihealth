"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, AlertCircle, Key } from "lucide-react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "sonner";
import { Button, Input } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";

// Validation Schema
const forgotSchema = yup.object().shape({
  email: yup.string().email("Invalid email format").required("Email is required"),
});

type ForgotFormData = yup.InferType<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: yupResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotFormData) => {
    setIsSubmitting(true);
    // Simulate API request to send reset email
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setIsSubmitting(false);

    toast.success(t("forgotPassword.successToast"));
    
    // Automatically redirect to /reset-password for simulated flow after a short delay
    setTimeout(() => {
      router.push("/reset-password");
    }, 2000);
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8 animate-in fade-in zoom-in-95 duration-200">
      
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/25">
          <Key className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
          {t("forgotPassword.title")}
        </h2>
        <p className="mt-1.5 text-xs text-muted leading-relaxed">
          {t("forgotPassword.subtitle")}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
        <div>
          <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-medium text-muted">
            {t("forgotPassword.emailLabel")}
          </label>
          <Input
            id="forgot-email"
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

        <Button type="submit" className="w-full mt-2" loading={isSubmitting}>
          {isSubmitting ? t("forgotPassword.submitting") : t("forgotPassword.submit")}
        </Button>
      </form>

    </div>
  );
}
