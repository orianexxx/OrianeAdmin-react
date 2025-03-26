import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "../ui/sidebar";
import { MailIcon, BellIcon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import EnvironmentSelector from "./EnvironmentSelector";

const DEBUG = false;

interface HeaderProps {
  onToggleSidebar: () => void;
  collapsed: boolean;
}

const routesMap: { [key: string]: string } = {
  "/dashboard": "Dashboard",
  "/users": "Users",
  "/content": "Content",
};

const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const location = useLocation();
  const { token, user, isAuthenticated, logout } = useAuth();
  const currentTitle = routesMap[location.pathname] || "Home";

  useEffect(() => {
    if (DEBUG) {
      console.log("Header -> Token:", token);
      console.log("Header -> User:", user);
    }
  }, [token, user]);

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2 px-4">
        <SidebarTrigger onClick={onToggleSidebar} className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="mr-2 flex items-center gap-4">
        <EnvironmentSelector />
        <Button
          variant="ghost"
          size="icon"
          className="bg-gray-100 text-gray-700"
        >
          <MailIcon className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="bg-gray-100 text-gray-700"
        >
          <BellIcon className="h-5 w-5" />
        </Button>
        {isAuthenticated && user?.email ? (
          <span className="text-sm text-gray-700">Welcome, {user.email}</span>
        ) : (
          <span className="text-sm text-gray-500">Not logged in</span>
        )}
        {isAuthenticated && (
          <Button onClick={logout} variant="outline" size="sm">
            Sign Out
          </Button>
        )}
      </div>
    </header>
  );
};

export default Header;
