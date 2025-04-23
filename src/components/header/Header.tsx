import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  ChevronDown,
  Search,
  LogOut,
  User,
  Settings,
  X,
  Sparkles,
  Zap,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useUIStore } from "@/stores/ui";
import EnvironmentSelector from "./EnvironmentSelector";

const DEBUG = false;

const routesMap: { [key: string]: string } = {
  "/dashboard": "Dashboard",
  "/handles": "Handles",
  "/content": "Content",
  "/contents": "Contents",
  "/ai-jobs": "AI Jobs",
  "/ai-results": "AI Results",
  // Otherwise it will format the pathname
};

const formatPathName = (path: string): string => {
  // Remove leading slash and split by dash or slash
  const parts = path.replace(/^\//, '').split(/[-/]/);
  // Capitalize each part and join with spaces
  return parts.map(part => 
    part.charAt(0).toUpperCase() + part.slice(1)
  ).join(' ');
};

const Header: React.FC = () => {
  const location = useLocation();
  const { token, user, logout } = useAuth();
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const currentTitle = routesMap[location.pathname] || formatPathName(location.pathname) || "Unknown";
  const [notifications] = useState(3);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (DEBUG) {
      console.log("Header -> Token:", token);
      console.log("Header -> User:", user);
    }
  }, [token, user]);

  return (
    <TooltipProvider>
      <header
        className={`sticky top-0 z-30 flex h-16 items-center gap-4 bg-background/95 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-shadow duration-200 ${
          isScrolled ? "shadow-sm" : ""
        }`}
      >
        <div className="flex items-center gap-2 md:gap-6">
          <SidebarTrigger 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="-ml-1" 
          />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Admin</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{currentTitle}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <EnvironmentSelector />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <div className="relative hidden md:flex">
            <AnimatePresence mode="wait" initial={false}>
              {isSearchOpen ? (
                <motion.div
                  key="search-input"
                  className="flex items-center"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 300, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-12 rounded-full bg-muted/50 border-muted focus-visible:bg-background"
                    autoFocus
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1 h-7 w-7 rounded-full"
                    onClick={() => {
                      setSearchQuery("");
                      setIsSearchOpen(false);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="search-icon"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-full"
                    onClick={() => setIsSearchOpen(true)}
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 w-9 rounded-full"
              >
                <Mail className="h-5 w-5" />
                {messages > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
                    <Badge className="relative h-5 w-5 rounded-full p-0 flex items-center justify-center bg-blue-500 text-white text-xs">
                      {messages}
                    </Badge>
                  </span>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Messages</TooltipContent>
          </Tooltip> */}

          <Sheet>
            <Tooltip>
              <TooltipTrigger asChild>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-9 w-9 rounded-full"
                  >
                    <Bell className="h-5 w-5" />
                    {/* {notifications > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                        <Badge className="relative h-5 w-5 rounded-full p-0 flex items-center justify-center bg-red-500 text-white text-xs">
                          {notifications}
                        </Badge>
                      </span>
                    )} */}
                  </Button>
                </SheetTrigger>
              </TooltipTrigger>
              <TooltipContent>Notifications</TooltipContent>
            </Tooltip>
            <SheetContent className="sm:max-w-md">
              <SheetHeader>
                <SheetTitle>Notifications</SheetTitle>
                <SheetDescription>
                  You have {notifications} unread notifications
                </SheetDescription>
              </SheetHeader>
              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-4 rounded-lg border p-4 bg-muted/30">
                  <div className="rounded-full bg-primary/10 p-2">
                    <Zap className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">
                        New AI match detected
                      </p>
                      <Badge variant="outline" className="text-xs">
                        New
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Content from @ivisaur91 matched with @denpasar.viral
                    </p>
                    <p className="text-xs text-muted-foreground">
                      2 minutes ago
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-lg border p-4 bg-muted/30">
                  <div className="rounded-full bg-amber-500/10 p-2">
                    <Shield className="h-4 w-4 text-amber-500" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">
                        Content protection alert
                      </p>
                      <Badge variant="outline" className="text-xs">
                        New
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      High similarity match (78.5%) detected for protected
                      content
                    </p>
                    <p className="text-xs text-muted-foreground">1 hour ago</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-lg border p-4 bg-muted/30">
                  <div className="rounded-full bg-green-500/10 p-2">
                    <Sparkles className="h-4 w-4 text-green-500" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">
                      AI processing complete
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Batch processing of 24 videos completed successfully
                    </p>
                    <p className="text-xs text-muted-foreground">Yesterday</p>
                  </div>
                </div>
              </div>
              <SheetFooter className="mt-6">
                <Button variant="outline" className="w-full">
                  View all notifications
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            Welcome, <span className="text-foreground">{user?.email}</span>
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-9 gap-1 px-2 relative">
                <div className="relative">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src="https://github.com/shadcn.png" />
                    <AvatarFallback>TE</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-green-500 border border-background" />
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="flex items-center gap-2">
                <span>My Account</span>
                <Badge className="ml-auto bg-gradient-to-r from-amber-500 to-orange-500 text-white">
                  Premium
                </Badge>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">
                  <button
                    onClick={logout}
                    className="flex items-center gap-4"
                  >
                    <LogOut className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    <span>Sign Out</span>
                  </button>
            
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </TooltipProvider>
  );
};

export default Header;
