"use client";

import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Menu, Bell } from "lucide-react";

interface HeaderProps {
    onMobileMenuToggle: () => void;
    title?: string;
}

export function Header({ onMobileMenuToggle, title }: HeaderProps) {
    return (
        <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-6 bg-[var(--bg-secondary)]/80 backdrop-blur-md border-b border-[var(--border)]">
            <div className="flex items-center gap-3">
                <button
                    onClick={onMobileMenuToggle}
                    className="flex items-center justify-center w-9 h-9 rounded-lg md:hidden hover:bg-[var(--bg-tertiary)] transition-colors"
                    aria-label="Toggle menu"
                >
                    <Menu size={20} className="text-[var(--text-secondary)]" />
                </button>
                {title && (
                    <h1 className="text-lg font-semibold text-[var(--text-primary)]">
                        {title}
                    </h1>
                )}
            </div>

            <div className="flex items-center gap-2">
                <button
                    className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors"
                    aria-label="Notifications"
                >
                    <Bell size={18} className="text-[var(--text-secondary)]" />
                </button>
                <ThemeToggle />
                <div className="hidden md:flex items-center gap-2 ml-2 pl-2 border-l border-[var(--border)]">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--chart-2)] flex items-center justify-center text-white text-xs font-bold">
                        D
                    </div>
                </div>
            </div>
        </header>
    );
}
