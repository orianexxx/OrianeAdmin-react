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
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="min-h-screen flex flex-col bg-background">
        <Sidebar open={open} setOpen={setOpen}>
          <SidebarBody className="flex flex-col justify-between gap-10 h-full overflow-y-auto">
            <div className="flex flex-col flex-1">
              <div className="pt-14 flex flex-col gap-2">
                {navItems.map(
                  (item, i) =>
                    item.visible &&
                    item.protected && (
                      <SidebarLink
                        data-testid={"sidebarLink_" + i}
                        key={item.href + i}
                        link={item}
                      />
                    )
                )}
              </div>
            </div>
          </SidebarBody>
        </Sidebar>
        <main
          className="flex-1 overflow-y-auto"
          style={{
            height: "calc(100vh - 64px)",
          }}
        >
          {children}
        </main>
        <Toaster />
      </div>
    </div>
  );
};

export default AppLayout;
