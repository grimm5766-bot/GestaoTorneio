import { redirect } from "next/navigation";

import { AppHeader } from "@/components/layout/AppHeader";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { getServerUserProfile, routeForRole } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await getServerUserProfile();

  if (!profile.user) redirect("/login");
  if (profile.role !== "admin") redirect(routeForRole(profile.role));

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <AppHeader subtitle={profile.name ? `Bem-vindo, ${profile.name}` : "Painel administrativo"} />
      <div className="mx-auto flex w-full max-w-7xl gap-4 px-3 py-3">
        <AdminSidebar />
        <main className="flex-1 space-y-4">{children}</main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
