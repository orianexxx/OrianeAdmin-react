import {
  Zap,
  Layers,
  Cpu,
  LucideTarget,
  ActivityIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const modelBadges = {
  "SSCD_DISC_MIXUP": {
    icon: Layers,
    color: "blue",
    label: "MixUp"
  },
  "SSCD_DISC_BLUR": {
    icon: LucideTarget,
    color: "orange",
    label: "Blur"
  },
  "SSCD_DISC_LARGE": {
    icon: Cpu,
    color: "red",
    label: "Large"
  },
  "SSCD_DISC_ADVANCED": {
    icon: Zap,
    color: "violet",
    label: "Advanced"
  },
  "SSCD_IMAGENET_MIXUP": {
    icon: Layers,
    color: "blue",
    label: "MixUp"
  },
  "SSCD_IMAGENET_BLUR": {
    icon: ActivityIcon,
    color: "orange",
    label: "Blur"
  },
  "SSCD_IMAGENET_ADVANCED": {
    icon: Zap,
    color: "violet",
    label: "Advanced"
  },
  "VIT+SAM": {
    icon: Cpu,
    color: "gray",
    label: "VIT+SAM"
  },
  "VIT": {
    icon: Cpu,
    color: "gray",
    label: "VIT"
  },
  "SAM": {
    icon: Cpu,
    color: "gray",
    label: "SAM"
  }
};

export const getModelBadge = (model: keyof typeof modelBadges | string) => {
  const badge = modelBadges[model.split(".")[0] as keyof typeof modelBadges] || {
    icon: Cpu,
    color: "gray",
    label: model
  };

  const Icon = badge.icon;
  const colorClasses = {
    violet: "bg-violet-50 text-violet-600 border-violet-200",
    blue: "bg-blue-50 text-blue-600 border-blue-200",
    gray: "bg-gray-50 text-gray-600 border-gray-200",
    orange: "bg-orange-50 text-orange-600 border-orange-200",
    red: "bg-red-50 text-red-600 border-red-200"
  };

  return (
    <Badge className={`${colorClasses[badge.color as keyof typeof colorClasses]} px-2.5 py-1 flex items-center gap-1.5 hover:bg-gray-100 transition-colors`}>
      <Icon className="h-3.5 w-3.5" />
      <span className="font-mono text-xs">
        {model}
      </span>
    </Badge>
  );
};
