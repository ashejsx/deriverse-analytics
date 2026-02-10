'use client';

import {
    BarChart,
    Bar,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts';
import { useMemo } from 'react';
import { formatCurrency } from '@/lib/utils/format';
import type { TimePerformance } from '@/types/analytics';

interface PerformanceBarChartProps {
    data: TimePerformance[];
    title?: string;
}

export function PerformanceBarChart({ data }: PerformanceBarChartProps) {
    const chartData = useMemo(
        () =>
            data.map((d) => ({
                ...d,
                fill: d.pnl >= 0 ? '#22c55e' : '#ef4444',
            })),
        [data]
    );

    return (
        <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--border)"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="period"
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
                        width={55}
                    />
                    <Tooltip
                        content={({ active, payload }) => {
                            if (!active || !payload?.[0]) return null;
                            const d = payload[0].payload as TimePerformance & { fill: string };
                            return (
                                <div className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg px-3 py-2 shadow-lg">
                                    <p className="text-xs text-[var(--text-muted)] mb-1">{d.period}</p>
                                    <p
                                        className={`text-sm font-bold font-mono-nums ${d.pnl >= 0 ? 'text-[var(--profit)]' : 'text-[var(--loss)]'
                                            }`}
                                    >
                                        {formatCurrency(d.pnl)}
                                    </p>
                                    <p className="text-xs text-[var(--text-secondary)]">
                                        {d.tradeCount} trades · {(d.winRate * 100).toFixed(0)}% win
                                    </p>
                                </div>
                            );
                        }}
                    />
                    <Bar
                        dataKey="pnl"
                        radius={[4, 4, 0, 0]}
                        fill="#6366f1"
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={index} fill={entry.fill} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
