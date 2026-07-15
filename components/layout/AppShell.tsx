import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import type { Role } from "@prisma/client";

type AppShellProps = {
  children: React.ReactNode;
  userName: string;
  userRole: Role;
};

export function AppShell({ children, userName, userRole }: AppShellProps) {
  return (
    <div className="min-h-screen bg-surface">
      <Sidebar />
      <div className="ml-sidebar-width flex min-h-screen min-w-0 flex-col">
        <Topbar userName={userName} userRole={userRole} />
        <main className="mt-16 flex-1 space-y-gutter p-margin-desktop">
          {children}
        </main>
      </div>
    </div>
  );
}
