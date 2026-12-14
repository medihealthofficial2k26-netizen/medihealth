import { MerchantHeader } from "@/components/dashboard/merchant/header";
import { MerchantSidebar } from "@/components/dashboard/merchant/sidebar";
import { AuthGuard } from "@/components/dashboard/auth-guard";
import { MerchantOnboardingGate } from "@/components/pages/merchant/onboarding-gate";

export default function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard requiredRole="merchant">
      <div className="min-h-screen bg-background">
        <MerchantSidebar />
        <div className="pl-64">
          <MerchantHeader />
          <main className="p-6">
            <MerchantOnboardingGate>{children}</MerchantOnboardingGate>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
