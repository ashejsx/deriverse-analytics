"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[var(--bg-primary)]">
            <Sidebar
                collapsed={sidebarCollapsed}
                onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
            />

            <MobileNav
                open={mobileNavOpen}
                onClose={() => setMobileNavOpen(false)}
            />

            <div
                className={`transition-all duration-200 ${sidebarCollapsed ? "md:ml-16" : "md:ml-60"
                    }`}
            >
                <Header
                    onMobileMenuToggle={() => setMobileNavOpen(!mobileNavOpen)}
                />

                <main className="p-4 md:p-6 pb-20 md:pb-6 max-w-[1440px] mx-auto">
                    <div className="animate-fade-in">{children}</div>
                </main>
            </div>
        </div>
    );
}
