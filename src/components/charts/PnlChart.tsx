'use client';

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts';
import { useMemo } from 'react';
import { calculateDailyPnl } from '@/lib/analytics/pnl';
import { formatCurrency, formatDate } from '@/lib/utils/format';
import type { Trade } from '@/types/trade';

interface PnlChartProps {
    trades: Trade[];
}

export function PnlChart({ trades }: PnlChartProps) {
    const data = useMemo(() => calculateDailyPnl(trades), [trades]);

    if (data.length === 0) return null;

    return (
        <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <defs>
                        <linearGradient id="pnlGradientPos" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="pnlGradientNeg" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--border)"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="timestamp"
                        tickFormatter={(ts) => {
                            const d = new Date(ts);
                            return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                        }}
                        stroke="var(--text-muted)"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        tickFormatter={(v) => formatCurrency(v, 0)}
                        stroke="var(--text-muted)"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        width={60}
                    />
                    <Tooltip
                        content={({ active, payload }) => {
                            if (!active || !payload?.[0]) return null;
                            const point = payload[0].payload;
                            return (
                                <div className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg px-3 py-2 shadow-lg">
                                    <p className="text-xs text-[var(--text-muted)]">
                                        {formatDate(point.timestamp)}
                                    </p>
                                    <p className={`text-sm font-bold font-mono-nums ${point.cumulativePnl >= 0 ? 'text-[var(--profit)]' : 'text-[var(--loss)]'
                                        }`}>
                                        P&L: {formatCurrency(point.cumulativePnl)}
                                    </p>
                                    <p className="text-xs text-[var(--text-secondary)]">
                                        Daily: {formatCurrency(point.dailyPnl)}
                                    </p>
                                </div>
                            );
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey="cumulativePnl"
                        stroke={data[data.length - 1]?.cumulativePnl >= 0 ? '#22c55e' : '#ef4444'}
                        strokeWidth={2}
                        fill={`url(#${data[data.length - 1]?.cumulativePnl >= 0 ? 'pnlGradientPos' : 'pnlGradientNeg'})`}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
