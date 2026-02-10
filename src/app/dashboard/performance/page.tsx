'use client';

import { useMemo } from 'react';
import { useTradeData } from '@/hooks/useTradeData';
import { Card, CardHeader } from '@/components/shared/Card';
import { PerformanceHeatmap } from '@/components/charts/PerformanceHeatmap';
import { PerformanceBarChart } from '@/components/charts/PerformanceBarChart';
import { FeeBreakdownChart } from '@/components/charts/FeeBreakdown';
import { PnlChart } from '@/components/charts/PnlChart';
import {
    performanceByDayOfWeek,
    performanceBySession,
    performanceByMonth,
} from '@/lib/analytics/performance';
import { calculateFeeBreakdown } from '@/lib/analytics/fees';
import { formatCurrency } from '@/lib/utils/format';
import { Loader2 } from 'lucide-react';

export default function PerformancePage() {
    const { closedTrades, isLoading } = useTradeData();

    const dayOfWeek = useMemo(() => performanceByDayOfWeek(closedTrades), [closedTrades]);
    const sessions = useMemo(() => performanceBySession(closedTrades), [closedTrades]);
    const monthly = useMemo(() => performanceByMonth(closedTrades), [closedTrades]);
    const fees = useMemo(() => calculateFeeBreakdown(closedTrades), [closedTrades]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                    <Loader2 size={24} className="animate-spin" />
                    <span>Loading performance data...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Performance Analytics</h1>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                    Deep time-based performance analysis and insights
                </p>
            </div>

            {/* Heatmap */}
            <Card>
                <CardHeader
                    title="Performance Heatmap"
                    subtitle="P&L by day of week and hour (UTC)"
                />
                <div className="px-5 pb-5">
                    <PerformanceHeatmap trades={closedTrades} />
                </div>
            </Card>

            {/* Day of week + Session */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card>
                    <CardHeader title="Day of Week" subtitle="P&L by trading day" />
                    <div className="px-3 pb-4">
                        <PerformanceBarChart data={dayOfWeek} />
                    </div>
                </Card>
                <Card>
                    <CardHeader title="Trading Sessions" subtitle="Asia / Europe / US" />
                    <div className="px-3 pb-4">
                        <PerformanceBarChart data={sessions} />
                    </div>
                </Card>
            </div>

            {/* Monthly + Equity Curve */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card>
                    <CardHeader title="Monthly P&L" subtitle="Performance by month" />
                    <div className="px-3 pb-4">
                        <PerformanceBarChart data={monthly} />
                    </div>
                </Card>
                <Card>
                    <CardHeader title="Equity Curve" subtitle="Portfolio value over time" />
                    <div className="px-3 pb-4">
                        <PnlChart trades={closedTrades} />
                    </div>
                </Card>
            </div>

            {/* Fee analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card>
                    <CardHeader title="Fee Breakdown" subtitle="Fee composition analysis" />
                    <div className="px-3 pb-4">
                        <FeeBreakdownChart trades={closedTrades} />
                    </div>
                </Card>
                <Card className="p-5">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Fee Summary</h3>
                    <div className="space-y-3">
                        {[
                            { label: 'Entry Fees', value: fees.entryFees },
                            { label: 'Exit Fees', value: fees.exitFees },
                            { label: 'Funding Fees', value: fees.fundingFees },
                            { label: 'Total Fees', value: fees.totalFees, bold: true },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className={`flex items-center justify-between py-2 ${item.bold ? 'border-t border-[var(--border)] pt-3' : ''
                                    }`}
                            >
                                <span
                                    className={`text-sm ${item.bold ? 'font-semibold text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                                        }`}
                                >
                                    {item.label}
                                </span>
                                <span
                                    className={`text-sm font-mono-nums ${item.bold ? 'font-bold text-[var(--warning)]' : 'text-[var(--text-primary)]'
                                        }`}
                                >
                                    {formatCurrency(item.value)}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Fees by symbol */}
                    <div className="mt-6">
                        <h4 className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider mb-3">
                            By Symbol
                        </h4>
                        <div className="space-y-2">
                            {Object.entries(fees.feesBySymbol)
                                .sort(([, a], [, b]) => b - a)
                                .map(([symbol, fee]) => (
                                    <div key={symbol} className="flex items-center justify-between">
                                        <span className="text-xs text-[var(--text-secondary)]">{symbol}</span>
                                        <span className="text-xs font-mono-nums text-[var(--text-primary)]">
                                            {formatCurrency(fee)}
                                        </span>
                                    </div>
                                ))}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
