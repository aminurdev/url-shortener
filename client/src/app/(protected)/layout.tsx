import { AppSidebar } from "@/components/dashboard/app-sidebar";
import Breadcrumbs from "@/components/dashboard/breadcrumbs";
import DashboardNav from "@/components/dashboard/dashboard-nav";
import { EmailVerificationBanner } from "@/components/dashboard/email-verification-banner";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import ProtectedContext from "@/contexts/ProtectedContext";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ProtectedContext>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <DashboardNav />
          <EmailVerificationBanner />
          <div className="flex flex-1 flex-col gap-5 py-6 px-4 sm:px-8 bg-muted/30 min-h-[calc(100vh-3.5rem)]">
            <Breadcrumbs />
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </ProtectedContext>
  );
}
