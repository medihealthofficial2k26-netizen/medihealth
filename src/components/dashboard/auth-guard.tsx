"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/common";

interface AuthGuardProps {
  requiredRole: "super_admin" | "merchant";
  children: React.ReactNode;
}

export function AuthGuard({ requiredRole, children }: AuthGuardProps) {
  const router = useRouter();
  const { user, token, isAuthenticated } = useAuthStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated || !token || !user) {
      router.replace(requiredRole === "merchant" ? "/login?role=merchant" : "/login");
    }
  }, [hydrated, isAuthenticated, token, user, requiredRole, router]);

  if (!hydrated || !isAuthenticated || !token || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
        Verifying session...
      </div>
    );
  }

  if (user.role !== requiredRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="max-w-md rounded-2xl border border-danger/30 bg-card p-6 text-center shadow-lg space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-foreground">Access Restricted</h2>
          <p className="text-xs text-muted">
            Your account role ({user.role === "super_admin" ? "Admin" : "Merchant"}) does not have permission to access this portal.
          </p>
          <Button
            onClick={() =>
              router.replace(user.role === "super_admin" ? "/admin/dashboard" : "/merchant/dashboard")
            }
          >
            Go to Your Portal
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
