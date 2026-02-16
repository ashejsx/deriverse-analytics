'use client';

import { useTradeData } from '@/hooks/useTradeData';
import { usePortfolioMetrics } from '@/hooks/usePortfolioMetrics';
import { TradeTable } from '@/components/dashboard/TradeTable';
import { TradeFilters } from '@/components/dashboard/TradeFilters';
import { Card } from '@/components/shared/Card';
import { formatCurrency, formatPnl } from '@/lib/utils/format';
import { Loader2, Download } from 'lucide-react';

export default function HistoryPage() {
    const { trades, closedTrades, isLoading } = useTradeData();
    const metrics = usePortfolioMetrics(closedTrades);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                    <Loader2 size={24} className="animate-spin" />
                    <span>Loading trade history...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--text-primary)]">Trade History</h1>
                    <p className="text-sm text-[var(--text-secondary)] mt-1">
                        All trades with filtering, sorting, and Solana Explorer links
                    </p>
                </div>
                <button
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg text-[var(--text-secondary)] hover:border-[var(--accent)] transition-colors"
                    onClick={() => {
                        // Wrap values in quotes and escape embedded quotes to
                        // prevent CSV-injection (e.g. fields starting with =, +, -, @).
                        const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

                        const csv = [
                            ['Symbol', 'Direction', 'Entry', 'Exit', 'Size', 'Leverage', 'PnL', 'Fees', 'Date', 'TX'].map(esc).join(','),
                            ...trades.map(t => [
                                esc(t.symbol),
                                esc(t.direction),
                                esc(t.entryPrice.toFixed(4)),
                                esc(t.exitPrice?.toFixed(4) ?? ''),
                                esc(t.size.toFixed(4)),
                                esc(t.leverage),
                                esc(t.realizedPnl.toFixed(2)),
                                esc(t.fees.total.toFixed(2)),
                                esc(new Date(t.entryTimestamp).toISOString()),
                                esc(t.txSignature),
                            ].join(','))
                        ].join('\n');

                        const blob = new Blob([csv], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'deriverse-trades.csv';
                        a.click();
                        URL.revokeObjectURL(url);
                    }}
                >
                    <Download size={16} />
                    Export CSV
                </button>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                    { label: 'Total Trades', value: String(trades.length), color: 'var(--text-primary)' },
                    { label: 'Total P&L', value: formatPnl(metrics.totalPnl), color: metrics.totalPnl >= 0 ? 'var(--profit)' : 'var(--loss)' },
                    { label: 'Win Rate', value: `${(metrics.winRate * 100).toFixed(1)}%`, color: metrics.winRate >= 0.5 ? 'var(--profit)' : 'var(--loss)' },
                    { label: 'Total Fees', value: formatCurrency(metrics.totalFees), color: 'var(--warning)' },
                ].map((stat) => (
                    <Card key={stat.label} className="p-4" hover={false}>
                        <p className="text-xs text-[var(--text-muted)] mb-1">{stat.label}</p>
                        <p className="text-lg font-bold font-mono-nums" style={{ color: stat.color }}>
                            {stat.value}
                        </p>
                    </Card>
                ))}
            </div>

            {/* Filters */}
            <Card className="p-4" hover={false}>
                <TradeFilters />
            </Card>

            {/* Table */}
            <Card hover={false}>
                <TradeTable trades={trades} />
            </Card>
        </div>
    );
}
