'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatPnl, formatPercent } from '@/lib/utils/format';

interface PnlCardProps {
    totalPnl: number;
    totalPnlPercent: number;
    totalTrades: number;
}

export function PnlCard({ totalPnl, totalPnlPercent, totalTrades }: PnlCardProps) {
    const isPositive = totalPnl >= 0;

    return (
        <div
            className={`relative overflow-hidden rounded-xl border p-6 ${isPositive
                    ? 'bg-gradient-to-br from-[var(--profit-muted)] to-[var(--bg-secondary)] border-[var(--profit)]/20'
                    : 'bg-gradient-to-br from-[var(--loss-muted)] to-[var(--bg-secondary)] border-[var(--loss)]/20'
                }`}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-[var(--text-secondary)] mb-1">
                        Total Realized P&L
                    </p>
                    <p
                        className={`text-3xl sm:text-4xl font-bold font-mono-nums tracking-tight ${isPositive ? 'text-[var(--profit)]' : 'text-[var(--loss)]'
                            }`}
                    >
                        {formatPnl(totalPnl)}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                        <span
                            className={`text-sm font-medium font-mono-nums ${isPositive ? 'text-[var(--profit)]' : 'text-[var(--loss)]'
                                }`}
                        >
                            {formatPercent(totalPnlPercent)}
                        </span>
                        <span className="text-xs text-[var(--text-muted)]">
                            across {totalTrades} trades
                        </span>
                    </div>
                </div>
                <div
                    className={`flex items-center justify-center w-12 h-12 rounded-xl ${isPositive ? 'bg-[var(--profit)]/10' : 'bg-[var(--loss)]/10'
                        }`}
                >
                    {isPositive ? (
                        <TrendingUp size={24} className="text-[var(--profit)]" />
                    ) : (
                        <TrendingDown size={24} className="text-[var(--loss)]" />
                    )}
                </div>
            </div>
        </div>
    );
}
