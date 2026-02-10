"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, TrendingUp } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav-items";

interface SidebarProps {
    collapsed: boolean;
    onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
    const pathname = usePathname();

    return (
        <aside
            className={`fixed top-0 left-0 z-40 h-screen bg-[var(--bg-secondary)] border-r border-[var(--border)] sidebar-transition hidden md:flex flex-col ${collapsed ? "w-16" : "w-60"
                }`}
        >
            {/* Logo */}
            <div className="flex items-center h-16 px-4 border-b border-[var(--border)]">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--accent)] text-white shrink-0">
                        <TrendingUp size={18} />
                    </div>
                    {!collapsed && (
                        <span className="font-semibold text-sm text-[var(--text-primary)] truncate">
                            Deriverse
                        </span>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                    const isActive =
                        pathname === item.href ||
                        (item.href !== "/dashboard" && pathname.startsWith(item.href));
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                                ? "bg-[var(--accent-muted)] text-[var(--accent)]"
                                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]"
                                } ${collapsed ? "justify-center" : ""}`}
                            title={collapsed ? item.label : undefined}
                        >
                            <Icon size={20} className="shrink-0" />
                            {!collapsed && <span>{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>

            {/* Collapse toggle */}
            <div className="px-3 py-3 border-t border-[var(--border)]">
                <button
                    onClick={onToggle}
                    className="flex items-center justify-center w-full py-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
                    aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                </button>
            </div>
        </aside>
    );
}
