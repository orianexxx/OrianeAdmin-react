import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
import useApi from "@/hooks/useApi";
import { useAuth } from "@/hooks/useAuth";
import EnvironmentSelector from "./EnvironmentSelector";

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
  const navigate = useNavigate();
  const api = useApi();
  const { token, setToken } = useAuth();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        if (!token) return;

        const response = await api.get.auth();

        setUserEmail(response.email || "Unknown");
      } catch (error) {
        console.error("Error fetching user data:", error);
        setUserEmail(null);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      await api.del.logout();
      setToken(null);
      localStorage.removeItem("access_token");
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };
  const currentTitle = routesMap[location.pathname] || "Home";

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
        <span className="text-sm text-gray-700">{userEmail}</span>
        <Button onClick={handleLogout} variant="outline" size="sm">
          Sign Out
        </Button>
      </div>
    </header>
  );
};

export default Header;
