"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "sonner";
import { Button, Input } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";

// Validation Schema
const resetSchema = yup.object().shape({
  password: yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  confirmPassword: yup.string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
});

type ResetFormData = yup.InferType<typeof resetSchema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormData>({
    resolver: yupResolver(resetSchema),
  });

  const onSubmit = async (data: ResetFormData) => {
    setIsSubmitting(true);
    // Simulate API request to update password
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setIsSubmitting(false);

    toast.success(t("resetPassword.successToast"));
    
    // Redirect back to login screen after successful simulation
    setTimeout(() => {
      router.push("/login");
    }, 2000);
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8 animate-in fade-in zoom-in-95 duration-200">
      
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-success text-white shadow-md shadow-success/20">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
          {t("resetPassword.title")}
        </h2>
        <p className="mt-1.5 text-xs text-muted">
          {t("resetPassword.subtitle")}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
        <div>
          <label htmlFor="reset-password" className="mb-1.5 block text-xs font-medium text-muted">
            {t("resetPassword.newPasswordLabel")}
          </label>
          <Input
            id="reset-password"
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

        <div>
          <label htmlFor="reset-confirm" className="mb-1.5 block text-xs font-medium text-muted">
            {t("resetPassword.confirmPasswordLabel")}
          </label>
          <Input
            id="reset-confirm"
            type="password"
            placeholder="••••••••"
            leftIcon={<Lock className="h-4 w-4" />}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <span className="text-[10px] text-danger mt-1 block flex items-center gap-1 font-semibold">
              <AlertCircle className="h-3 w-3" />
              {errors.confirmPassword.message}
            </span>
          )}
        </div>

        <Button type="submit" className="w-full mt-2" loading={isSubmitting}>
          {isSubmitting ? t("resetPassword.submitting") : t("resetPassword.submit")}
        </Button>
      </form>

    </div>
  );
}
