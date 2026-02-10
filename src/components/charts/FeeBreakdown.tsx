'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useMemo } from 'react';
import { calculateFeeBreakdown } from '@/lib/analytics/fees';
import { formatCurrency } from '@/lib/utils/format';
import type { Trade } from '@/types/trade';

const COLORS = ['#6366f1', '#8b5cf6', '#f59e0b'];

interface FeeBreakdownChartProps {
    trades: Trade[];
}

export function FeeBreakdownChart({ trades }: FeeBreakdownChartProps) {
    const breakdown = useMemo(() => calculateFeeBreakdown(trades), [trades]);

    const data = [
        { name: 'Entry Fees', value: breakdown.entryFees },
        { name: 'Exit Fees', value: breakdown.exitFees },
        { name: 'Funding', value: breakdown.fundingFees },
    ].filter((d) => d.value > 0);

    if (data.length === 0) return null;

    return (
        <div className="w-full h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                        strokeWidth={0}
                    >
                        {data.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip
                        formatter={((value: number | string | undefined) => [formatCurrency(Number(value ?? 0)), '']) as never}
                        contentStyle={{
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            fontSize: '12px',
                            color: 'var(--text-primary)',
                        }}
                    />
                    <Legend
                        formatter={(value) => (
                            <span className="text-xs text-[var(--text-secondary)]">{value}</span>
                        )}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
