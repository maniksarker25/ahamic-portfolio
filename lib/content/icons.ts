import { createElement } from 'react';
import {
  BadgeCheckIcon,
  BarChart3Icon,
  BoxIcon,
  BrainCircuitIcon,
  BriefcaseIcon,
  CloudIcon,
  CodeIcon,
  CpuIcon,
  DatabaseIcon,
  GaugeIcon,
  GlobeIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LightbulbIcon,
  LinkIcon,
  LockIcon,
  MegaphoneIcon,
  MonitorSmartphoneIcon,
  PaletteIcon,
  PenToolIcon,
  PlugIcon,
  RocketIcon,
  SearchIcon,
  ServerIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  SmartphoneIcon,
  SparklesIcon,
  TerminalIcon,
  UsersIcon,
  WorkflowIcon,
  WrenchIcon,
  type LucideIcon
} from 'lucide-react';

/**
 * Icons an admin can pick for a service. Stored in the database by name,
 * so only names listed here are accepted (see lib/server/validation.ts).
 */
export const ICONS = {
  PenTool: PenToolIcon,
  Box: BoxIcon,
  Palette: PaletteIcon,
  BadgeCheck: BadgeCheckIcon,
  Code: CodeIcon,
  Smartphone: SmartphoneIcon,
  MonitorSmartphone: MonitorSmartphoneIcon,
  Cpu: CpuIcon,
  Layers: LayersIcon,
  Rocket: RocketIcon,
  Database: DatabaseIcon,
  Users: UsersIcon,
  Plug: PlugIcon,
  Link: LinkIcon,
  Sparkles: SparklesIcon,
  BrainCircuit: BrainCircuitIcon,
  Cloud: CloudIcon,
  Server: ServerIcon,
  Wrench: WrenchIcon,
  Gauge: GaugeIcon,
  Lightbulb: LightbulbIcon,
  ShieldCheck: ShieldCheckIcon,
  Lock: LockIcon,
  ShoppingCart: ShoppingCartIcon,
  LayoutDashboard: LayoutDashboardIcon,
  BarChart3: BarChart3Icon,
  Search: SearchIcon,
  Megaphone: MegaphoneIcon,
  Globe: GlobeIcon,
  Workflow: WorkflowIcon,
  Terminal: TerminalIcon,
  Briefcase: BriefcaseIcon
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export function getIcon(name: string | undefined): LucideIcon {
  return (name && name in ICONS ? ICONS[name as IconName] : CodeIcon);
}

/** Renders a registry icon by name (a stable component, so React never sees a "new" component per render). */
export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  return createElement(getIcon(name), { className, 'aria-hidden': true });
}
