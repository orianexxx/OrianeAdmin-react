import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BrainCircuit,
  Sparkles,
} from "lucide-react";
import DashboardPage from "@/pages/dashboard";
import HandlesPage from "@/pages/handles";
import ContentsPage from "@/pages/contents";
import AiJobsPage from "@/pages/ai-jobs";
import AiResultsPage from "@/pages/ai-results";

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
    title: "Contents",
    url: "/contents",
    icon: ClipboardList,
    component: ContentsPage,
  },
  {
    title: "AI Jobs",
    url: "/ai-jobs",
    icon: BrainCircuit,
    component: AiJobsPage,
  },
  {
    title: "AI Results",
    url: "/ai-results",
    icon: Sparkles,
    component: AiResultsPage,
  },
];
