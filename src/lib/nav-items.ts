import {
    LayoutDashboard,
    BookOpen,
    History,
    BarChart3,
    Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
    href: string;
    label: string;
    icon: LucideIcon;
}

/**
 * Centralised list of sidebar / bottom-bar nav items.
 * Kept in one place so Sidebar, MobileNav and any future
 * nav element stay in sync automatically.
 */
export const NAV_ITEMS: NavItem[] = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/journal", label: "Journal", icon: BookOpen },
    { href: "/dashboard/history", label: "History", icon: History },
    { href: "/dashboard/performance", label: "Performance", icon: BarChart3 },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
];
