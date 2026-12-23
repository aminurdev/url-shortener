import { cookies } from "next/headers";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import DashboardNav from "@/components/dashboard/dashboard-nav";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import ProtectedContext from "@/contexts/ProtectedContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // The sidebar remembers in this cookie whether it was collapsed
  const isOpen = cookies().get("sidebar:state")?.value !== "false";
  return (
    <ProtectedContext>
      <SidebarProvider defaultOpen={isOpen}>
        <AppSidebar />
        <SidebarInset className="min-w-0 bg-canvas">
          <DashboardNav />
          <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </ProtectedContext>
  );
}
