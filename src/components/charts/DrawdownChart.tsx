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
import { calculateDrawdownSeries } from '@/lib/analytics/drawdown';
import { formatCurrency, formatDate, formatPercent } from '@/lib/utils/format';
import type { Trade } from '@/types/trade';

interface DrawdownChartProps {
    trades: Trade[];
}

export function DrawdownChart({ trades }: DrawdownChartProps) {
    const data = useMemo(() => calculateDrawdownSeries(trades), [trades]);

    if (data.length === 0) return null;

    return (
        <div className="w-full h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <defs>
                        <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0.05} />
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
                                    <p className="text-sm font-bold font-mono-nums text-[var(--loss)]">
                                        Drawdown: {formatCurrency(point.drawdown)}
                                    </p>
                                    <p className="text-xs text-[var(--text-secondary)]">
                                        {formatPercent(point.drawdownPercent)}
                                    </p>
                                </div>
                            );
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey="drawdown"
                        stroke="#ef4444"
                        strokeWidth={1.5}
                        fill="url(#drawdownGradient)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
