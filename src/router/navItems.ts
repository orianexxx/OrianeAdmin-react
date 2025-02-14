// src/router/navItems.ts
import { LayoutDashboard, Users, ClipboardList, Handshake } from "lucide-react";
import DashboardPage from "@/pages/dashboard";
import HandlesPage from "@/pages/handles";
import ContentPage from "@/pages/content";
import MatchesPage from "@/pages/matches";

export const navItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
    component: DashboardPage,
  },
  {
    title: "Handles",
    url: "/handles",
    icon: Users,
    component: HandlesPage,
  },
  {
    title: "Content",
    url: "/content",
    icon: ClipboardList,
    component: ContentPage,
  },
  {
    title: "Matches",
    url: "/matches",
    icon: Handshake,
    component: MatchesPage,
  },
];
