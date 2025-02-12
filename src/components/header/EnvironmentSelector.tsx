import React from "react";
import { useEnvironment } from "@/hooks/useEnvironment";
import { Environment } from "@/types/environment.types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const EnvironmentSelector: React.FC = () => {
  const { currentEnvironment, setEnvironment } = useEnvironment();

  return (
    <div className="flex items-center space-x-2">
      <Select
        value={currentEnvironment}
        onValueChange={(value: Environment) => setEnvironment(value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Select environment" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="dev">Development</SelectItem>
          <SelectItem value="prod">Production</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default EnvironmentSelector;
