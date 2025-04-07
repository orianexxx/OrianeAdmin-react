import React from "react";
import { useEnvironment } from "@/hooks/useEnvironment";
import { Globe, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Environment } from "@/types/environment.types";

const envData: Record<Environment, { label: string; color: string }> = {
  dev: { label: "Development", color: "bg-blue-500" },
  staging: { label: "Staging", color: "bg-amber-500" },
  prod: { label: "Production", color: "bg-green-500" },
};

const EnvironmentSelector: React.FC = () => {
  const { currentEnvironment, setEnvironment } = useEnvironment();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="hidden md:flex gap-1 h-9 border-dashed"
        >
          <Globe className="h-4 w-4 text-blue-500" />
          {envData[currentEnvironment]?.label || "Select environment"}
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Environments</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {Object.entries(envData).map(([key, { label, color }]) => (
            <DropdownMenuItem
              key={key}
              onSelect={() => setEnvironment(key as Environment)}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${color}`} />
                {label}
              </div>
              {currentEnvironment === key && (
                <Badge className={`${color} text-white`}>Active</Badge>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default EnvironmentSelector;
