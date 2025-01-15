import CreatorsPage from "@/pages/handles";
import DashboardPage from "@/pages/dashboard";
import ContentPage from "@/pages/content";
import {
  IconClipboardList,
  IconLayoutDashboard,
  IconUsers,
} from "@tabler/icons-react";

export const useNavItems = () => {
  return [
    {
      label: "Dashboard",
      href: "/dashboard",
      visible: true,
      protected: true,
      component: DashboardPage,
      icon: (
        <IconLayoutDashboard className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Users",
      href: "/users",
      visible: true,
      protected: true,
      component: CreatorsPage,
      icon: (
        <IconUsers className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Content",
      href: "/content",
      visible: true,
      protected: true,
      component: ContentPage,
      icon: (
        <IconClipboardList className="text-neutral-700 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
  ];
};
