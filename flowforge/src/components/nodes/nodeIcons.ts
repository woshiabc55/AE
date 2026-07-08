import {
  Play,
  MousePointerClick,
  Timer,
  TextCursorInput,
  Globe,
  Search,
  Shuffle,
  Terminal,
  Download,
  ArrowUpFromLine,
  ArrowDownToLine,
  Hash,
  Split,
  Repeat,
  Clock,
  ListOrdered,
  Sparkles,
  Tags,
  ScanText,
  type LucideIcon,
} from "lucide-react";

export const NODE_ICONS: Record<string, LucideIcon> = {
  Play,
  MousePointerClick,
  Timer,
  TextCursorInput,
  Globe,
  Search,
  Shuffle,
  Terminal,
  Download,
  ArrowUpFromLine,
  ArrowDownToLine,
  Hash,
  Split,
  Repeat,
  Clock,
  ListOrdered,
  Sparkles,
  Tags,
  ScanText,
};

export function getNodeIcon(name: string): LucideIcon {
  return NODE_ICONS[name] ?? Sparkles;
}
