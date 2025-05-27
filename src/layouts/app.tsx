import React from "react";
import { Outlet } from "react-router-dom";
import Header from "@/components/header/Header";
import { AppSidebar } from "@/components/sidebar/Sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useUIStore } from "@/stores/ui";

const AppLayout: React.FC = () => {
  const { sidebarOpen } = useUIStore();

  return (
    <SidebarProvider 
      open={sidebarOpen}
      defaultOpen={sidebarOpen}
    >
      <AppSidebar 
        collapsed={!sidebarOpen} 
      />
      <SidebarInset className="overflow-x-scroll">
        <Header />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <main className="min-h-screen min-w-full flex-1 rounded-xl bg-muted/50 md:min-h-min">
            <Outlet />
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AppLayout;
