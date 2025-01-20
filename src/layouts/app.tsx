import React, { useState } from "react";
import Header from "@/components/header/Header";
import {
  Sidebar,
  SidebarBody,
  SidebarLink,
} from "@/components/sidebar/Sidebar";
import { Toaster } from "@/components/ui/toaster";
import { useNavItems } from "@/router/nav";

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navItems = useNavItems();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <Header />

      {/* Body Section */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar open={open} setOpen={setOpen}>
          <SidebarBody className="h-full overflow-y-auto">
            <div className="pt-14 flex flex-col gap-2">
              {navItems.map(
                (item, i) =>
                  item.visible &&
                  item.protected && (
                    <SidebarLink
                      data-testid={`sidebarLink_${i}`}
                      key={item.href + i}
                      link={item}
                    />
                  )
              )}
            </div>
          </SidebarBody>
        </Sidebar>

        <main className="flex-1 overflow-y-auto">
          <div className="p-4">{children}</div>
        </main>
      </div>

      <Toaster />
    </div>
  );
};

export default AppLayout;
