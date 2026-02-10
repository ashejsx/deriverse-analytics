'use client';

import { useTradeData } from '@/hooks/useTradeData';
import { usePortfolioMetrics } from '@/hooks/usePortfolioMetrics';
import { PnlCard } from '@/components/dashboard/PnlCard';
import { StatsGrid } from '@/components/dashboard/StatsGrid';
import { WinRateGauge } from '@/components/dashboard/WinRateGauge';
import { LongShortRatio } from '@/components/dashboard/LongShortRatio';
import { RiskHealthScore } from '@/components/dashboard/RiskHealthScore';
import { PnlChart } from '@/components/charts/PnlChart';
import { DrawdownChart } from '@/components/charts/DrawdownChart';
import { Card, CardHeader } from '@/components/shared/Card';
import { Loader2, Info } from 'lucide-react';

export default function DashboardPage() {
    const { closedTrades, isLoading } = useTradeData();
    const metrics = usePortfolioMetrics(closedTrades);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                    <Loader2 size={24} className="animate-spin" />
                    <span>Loading trade data...</span>
                </div>
            </div>
        );
    }

    const longs = closedTrades.filter((t) => t.direction === 'long').length;
    const shorts = closedTrades.filter((t) => t.direction === 'short').length;

    return (
        <div className="space-y-6">
            {/* Demo mode banner */}
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent-muted)] text-[var(--accent)] text-sm">
                <Info size={16} />
                <span>
                    Showing demo data — connect a wallet with Deriverse trading history to see your analytics.
                </span>
            </div>

            {/* Page header */}
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Overview</h1>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                    Your trading performance at a glance
                </p>
            </div>

            {/* PnL hero */}
            <PnlCard
                totalPnl={metrics.totalPnl}
                totalPnlPercent={metrics.totalPnlPercent}
                totalTrades={metrics.totalTrades}
            />

            {/* Stats grid */}
            <StatsGrid metrics={metrics} />

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* PnL Chart */}
                <Card className="lg:col-span-2">
                    <CardHeader title="Cumulative P&L" subtitle="Daily realized P&L over time" />
                    <div className="px-2 pb-4">
                        <PnlChart trades={closedTrades} />
                    </div>
                </Card>

                {/* Gauges */}
                <div className="space-y-4">
                    <Card className="p-5">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Win Rate</h3>
                        <WinRateGauge
                            winRate={metrics.winRate}
                            winningTrades={metrics.winningTrades}
                            losingTrades={metrics.losingTrades}
                        />
                    </Card>
                    <Card className="p-5">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Risk Health</h3>
                        <RiskHealthScore score={metrics.riskHealthScore} />
                    </Card>
                </div>
            </div>

            {/* Drawdown + Direction */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Card className="lg:col-span-2">
                    <CardHeader title="Drawdown" subtitle="Equity drawdown from peak" />
                    <div className="px-2 pb-4">
                        <DrawdownChart trades={closedTrades} />
                    </div>
                </Card>

                <Card className="p-5">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">
                        Long / Short Ratio
                    </h3>
                    <LongShortRatio longs={longs} shorts={shorts} />
                </Card>
            </div>
        </div>
    );
}
