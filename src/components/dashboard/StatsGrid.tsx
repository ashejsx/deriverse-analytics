'use client';

import { Trophy, Target, Clock, TrendingUp, ArrowUpRight, ArrowDownRight, Activity, DollarSign } from 'lucide-react';
import { formatCurrency, formatPercent, formatDuration, formatNumber } from '@/lib/utils/format';
import type { PortfolioMetrics } from '@/types/analytics';

interface StatsGridProps {
    metrics: PortfolioMetrics;
}

export function StatsGrid({ metrics }: StatsGridProps) {
    const stats = [
        {
            label: 'Win Rate',
            value: `${(metrics.winRate * 100).toFixed(1)}%`,
            detail: `${metrics.winningTrades}W / ${metrics.losingTrades}L`,
            icon: Target,
            color: metrics.winRate >= 0.5 ? 'var(--profit)' : 'var(--loss)',
        },
        {
            label: 'Profit Factor',
            value: metrics.profitFactor === Infinity ? '∞' : metrics.profitFactor.toFixed(2),
            detail: metrics.profitFactor >= 1.5 ? 'Positive edge' : 'Needs improvement',
            icon: TrendingUp,
            color: metrics.profitFactor >= 1 ? 'var(--profit)' : 'var(--loss)',
        },
        {
            label: 'Avg Win / Loss',
            value: formatCurrency(metrics.avgWin),
            detail: `Loss: ${formatCurrency(Math.abs(metrics.avgLoss))}`,
            icon: Trophy,
            color: 'var(--chart-1)',
        },
        {
            label: 'Avg Duration',
            value: formatDuration(metrics.avgTradeDuration),
            detail: `${metrics.totalTrades} total trades`,
            icon: Clock,
            color: 'var(--chart-2)',
        },
        {
            label: 'Largest Win',
            value: formatCurrency(metrics.largestWin),
            detail: 'Best single trade',
            icon: ArrowUpRight,
            color: 'var(--profit)',
        },
        {
            label: 'Largest Loss',
            value: formatCurrency(Math.abs(metrics.largestLoss)),
            detail: 'Worst single trade',
            icon: ArrowDownRight,
            color: 'var(--loss)',
        },
        {
            label: 'Sharpe Ratio',
            value: metrics.sharpeRatio.toFixed(2),
            detail: metrics.sharpeRatio >= 1 ? 'Good risk-adjusted' : 'Below benchmark',
            icon: Activity,
            color: metrics.sharpeRatio >= 1 ? 'var(--profit)' : 'var(--warning)',
        },
        {
            label: 'Total Fees',
            value: formatCurrency(metrics.totalFees),
            detail: `Volume: ${formatNumber(metrics.totalVolume)}`,
            icon: DollarSign,
            color: 'var(--warning)',
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                    <div
                        key={stat.label}
                        className={`card p-4 opacity-0 animate-fade-in`}
                        style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'forwards' }}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                                {stat.label}
                            </span>
                            <Icon size={16} style={{ color: stat.color }} />
                        </div>
                        <p className="text-xl font-bold font-mono-nums text-[var(--text-primary)]">
                            {stat.value}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] mt-1">{stat.detail}</p>
                    </div>
                );
            })}
        </div>
    );
}
