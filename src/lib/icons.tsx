import {
  Award,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  FileCheck2,
  Hammer,
  HardHat,
  HeartHandshake,
  Home,
  Landmark,
  Layers,
  Paintbrush,
  Ruler,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export const ICON_MAP: Record<string, LucideIcon> = {
  Home,
  Building2,
  Compass,
  Paintbrush,
  Hammer,
  Landmark,
  ClipboardList,
  ShieldCheck,
  Award,
  FileCheck2,
  Users,
  Clock,
  HeartHandshake,
  Layers,
  Sparkles,
  CheckCircle2,
  HardHat,
  Ruler,
  Wrench,
};

export const AVAILABLE_ICON_NAMES = Object.keys(ICON_MAP);

export function DynamicIcon({
  name,
  className = "h-6 w-6",
}: {
  name: string;
  className?: string;
}) {
  const IconComponent = ICON_MAP[name] || Building2;
  return <IconComponent className={className} aria-hidden="true" />;
}
