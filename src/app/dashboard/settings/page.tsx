'use client';

import { useState } from 'react';
import { useTradeData } from '@/hooks/useTradeData';
import { useTradeStore } from '@/store/trade-store';
import { Card, CardHeader } from '@/components/shared/Card';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { formatCurrency, formatNumber } from '@/lib/utils/format';
import {
    Download,
    Database,
    Palette,
    Globe,
    FileText,
    RefreshCw,
    CheckCircle,
    AlertCircle,
} from 'lucide-react';

export default function SettingsPage() {
    const { allTrades, isLoading } = useTradeData();
    const { activeAdapter } = useTradeStore();
    const [exportStatus, setExportStatus] = useState<string | null>(null);

    const handleExportPdf = async () => {
        try {
            setExportStatus('generating');
            const html2canvas = (await import('html2canvas')).default;
            const jsPDF = (await import('jspdf')).default;

            const dashboardEl = document.querySelector('#dashboard-main');
            if (!dashboardEl) {
                setExportStatus('error');
                return;
            }

            const canvas = await html2canvas(dashboardEl as HTMLElement, {
                backgroundColor: '#0a0a0f',
                scale: 2,
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('l', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save('deriverse-analytics-report.pdf');
            setExportStatus('success');
            setTimeout(() => setExportStatus(null), 3000);
        } catch {
            setExportStatus('error');
            setTimeout(() => setExportStatus(null), 3000);
        }
    };

    const handleExportJson = () => {
        const data = JSON.stringify(allTrades, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'deriverse-trades.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Settings</h1>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                    Configure your dashboard preferences
                </p>
            </div>

            {/* Appearance */}
            <Card hover={false}>
                <CardHeader
                    title="Appearance"
                    action={<Palette size={16} className="text-[var(--text-muted)]" />}
                />
                <div className="px-5 pb-5">
                    <div className="flex items-center justify-between py-3">
                        <div>
                            <p className="text-sm text-[var(--text-primary)]">Theme</p>
                            <p className="text-xs text-[var(--text-muted)]">
                                Switch between dark and light mode
                            </p>
                        </div>
                        <ThemeToggle />
                    </div>
                </div>
            </Card>

            {/* Data Source */}
            <Card hover={false}>
                <CardHeader
                    title="Data Source"
                    action={<Database size={16} className="text-[var(--text-muted)]" />}
                />
                <div className="px-5 pb-5 space-y-3">
                    <div className="flex items-center justify-between py-2">
                        <div>
                            <p className="text-sm text-[var(--text-primary)]">Active Adapter</p>
                            <p className="text-xs text-[var(--text-muted)]">Currently using mock data</p>
                        </div>
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-[var(--accent-muted)] text-[var(--accent)] capitalize">
                            {activeAdapter}
                        </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-t border-[var(--border)]">
                        <div>
                            <p className="text-sm text-[var(--text-primary)]">Network</p>
                            <p className="text-xs text-[var(--text-muted)]">Solana network for RPC calls</p>
                        </div>
                        <span className="text-sm text-[var(--text-secondary)] font-mono-nums">
                            {process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet'}
                        </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-t border-[var(--border)]">
                        <div>
                            <p className="text-sm text-[var(--text-primary)]">Loaded Trades</p>
                            <p className="text-xs text-[var(--text-muted)]">Total trades in memory</p>
                        </div>
                        <span className="text-sm font-mono-nums text-[var(--text-primary)]">
                            {allTrades.length}
                        </span>
                    </div>
                </div>
            </Card>

            {/* Export */}
            <Card hover={false}>
                <CardHeader
                    title="Export"
                    action={<Download size={16} className="text-[var(--text-muted)]" />}
                />
                <div className="px-5 pb-5 space-y-3">
                    <button
                        onClick={handleExportJson}
                        className="w-full flex items-center justify-between p-3 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <FileText size={18} className="text-[var(--accent)]" />
                            <div className="text-left">
                                <p className="text-sm text-[var(--text-primary)]">Export as JSON</p>
                                <p className="text-xs text-[var(--text-muted)]">Raw trade data</p>
                            </div>
                        </div>
                        <span className="text-xs text-[var(--text-muted)]">
                            {allTrades.length} trades
                        </span>
                    </button>

                    <button
                        onClick={handleExportPdf}
                        disabled={exportStatus === 'generating'}
                        className="w-full flex items-center justify-between p-3 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors disabled:opacity-50"
                    >
                        <div className="flex items-center gap-3">
                            {exportStatus === 'generating' ? (
                                <RefreshCw size={18} className="text-[var(--accent)] animate-spin" />
                            ) : exportStatus === 'success' ? (
                                <CheckCircle size={18} className="text-[var(--profit)]" />
                            ) : exportStatus === 'error' ? (
                                <AlertCircle size={18} className="text-[var(--loss)]" />
                            ) : (
                                <Download size={18} className="text-[var(--accent)]" />
                            )}
                            <div className="text-left">
                                <p className="text-sm text-[var(--text-primary)]">Export as PDF</p>
                                <p className="text-xs text-[var(--text-muted)]">
                                    {exportStatus === 'generating'
                                        ? 'Generating...'
                                        : exportStatus === 'success'
                                            ? 'Downloaded!'
                                            : exportStatus === 'error'
                                                ? 'Generation failed'
                                                : 'Dashboard snapshot'}
                                </p>
                            </div>
                        </div>
                    </button>
                </div>
            </Card>

            {/* About */}
            <Card hover={false}>
                <CardHeader title="About" action={<Globe size={16} className="text-[var(--text-muted)]" />} />
                <div className="px-5 pb-5 space-y-2">
                    <div className="flex items-center justify-between py-2">
                        <span className="text-sm text-[var(--text-secondary)]">Version</span>
                        <span className="text-sm font-mono-nums text-[var(--text-muted)]">1.0.0</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-t border-[var(--border)]">
                        <span className="text-sm text-[var(--text-secondary)]">Protocol</span>
                        <span className="text-sm text-[var(--text-muted)]">Deriverse DEX</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-t border-[var(--border)]">
                        <span className="text-sm text-[var(--text-secondary)]">Chain</span>
                        <span className="text-sm text-[var(--text-muted)]">Solana</span>
                    </div>
                </div>
            </Card>
        </div>
    );
}
