"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav-items";

interface MobileNavProps {
    open: boolean;
    onClose: () => void;
}

export function MobileNav({ open, onClose }: MobileNavProps) {
    const pathname = usePathname();

    return (
        <>
            {/* Overlay */}
            {open && (
                <div
                    className="fixed inset-0 z-50 bg-black/50 md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Slide-out menu */}
            <div
                className={`fixed top-0 left-0 z-50 h-full w-64 bg-[var(--bg-secondary)] border-r border-[var(--border)] transition-transform duration-200 md:hidden ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex items-center h-16 px-4 border-b border-[var(--border)]">
                    <span className="font-semibold text-[var(--text-primary)]">
                        Deriverse
                    </span>
                </div>

                <nav className="px-3 py-4 space-y-1">
                    {NAV_ITEMS.map((item) => {
                        const isActive =
                            pathname === item.href ||
                            (item.href !== "/dashboard" && pathname.startsWith(item.href));
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                                    ? "bg-[var(--accent-muted)] text-[var(--accent)]"
                                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]"
                                    }`}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Bottom tab bar — show first 4 items */}
            <div className="fixed bottom-0 left-0 right-0 z-30 bg-[var(--bg-secondary)]/90 backdrop-blur-md border-t border-[var(--border)] md:hidden">
                <nav className="flex items-center justify-around h-14">
                    {NAV_ITEMS.slice(0, 4).map((item) => {
                        const isActive =
                            pathname === item.href ||
                            (item.href !== "/dashboard" && pathname.startsWith(item.href));
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium transition-colors ${isActive
                                    ? "text-[var(--accent)]"
                                    : "text-[var(--text-muted)]"
                                    }`}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </>
    );
}
