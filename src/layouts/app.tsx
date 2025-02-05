import React, { useState } from "react";
import Header from "@/components/header/Header";
import { AppSidebar } from "@/components/sidebar/Sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toaster";
import { Outlet } from "react-router-dom";

const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);

  const handleToggleSidebar = () => {
    setCollapsed((prev) => !prev);
  };
  return (
    <SidebarProvider>
      <AppSidebar collapsed={collapsed} />
      <SidebarInset>
        <Header onToggleSidebar={handleToggleSidebar} collapsed={collapsed} />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <main className="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-min">
            <Outlet />
          </main>
        </div>
        <Toaster />
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AppLayout;
