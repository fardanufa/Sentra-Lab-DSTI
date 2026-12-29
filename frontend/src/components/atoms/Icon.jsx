import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCheck2,
  Globe,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Server,
  Shield,
  ShieldAlert,
  Users,
  X,
  XCircle,
} from 'lucide-react';

const ICON_MAP = {
  Activity,
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCheck2,
  Globe,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Server,
  Shield,
  ShieldAlert,
  Users,
  X,
  XCircle,
};

export function Icon({ name, size = 18, className = '', strokeWidth = 1.75 }) {
  const Component = ICON_MAP[name];
  if (!Component) return null;
  return <Component size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
