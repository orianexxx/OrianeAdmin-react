import React from "react";
import { NavMain } from "@/components/NavMain";
import logoFull from "@/assets/logo.svg";
import logoSmall from "@/assets/oriane_favicon.png";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { navItems } from "@/router/navItems";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  collapsed: boolean;
}

export function AppSidebar({ collapsed, ...props }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" {...props} className="!z-50">
      <SidebarHeader className="mt-2">
        <a href="https://oriane.xyz" target="_blank" rel="noopener noreferrer">
          {collapsed ? (
            <img
              src={logoSmall}
              alt="Logo Compacto"
              className="h-6 mx-auto my-1"
            />
          ) : (
            <div className="flex items-center gap-2 px-3 my-1">
              <img src={logoFull} alt="Logo Completo" className="h-8 py-1" />
            </div>
          )}
        </a>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
    </Sidebar>
  );
}
