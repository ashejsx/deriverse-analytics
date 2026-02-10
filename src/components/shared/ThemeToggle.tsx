"use client";

import { useTheme } from "@/components/shared/ThemeProvider";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
    const { resolvedTheme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="relative flex items-center justify-center w-9 h-9 rounded-lg transition-colors hover:bg-[var(--bg-tertiary)]"
            aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
        >
            {resolvedTheme === "dark" ? (
                <Sun size={18} className="text-[var(--text-secondary)]" />
            ) : (
                <Moon size={18} className="text-[var(--text-secondary)]" />
            )}
        </button>
    );
}
