'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface LongShortRatioProps {
    longs: number;
    shorts: number;
}

export function LongShortRatio({ longs, shorts }: LongShortRatioProps) {
    const total = longs + shorts;
    if (total === 0) return null;

    const data = [
        { name: 'Long', value: longs, color: '#22c55e' },
        { name: 'Short', value: shorts, color: '#ef4444' },
    ];

    const longPct = ((longs / total) * 100).toFixed(0);
    const shortPct = ((shorts / total) * 100).toFixed(0);

    return (
        <div className="flex flex-col items-center gap-3">
            <div className="relative w-32 h-32">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={36}
                            outerRadius={52}
                            paddingAngle={3}
                            dataKey="value"
                            startAngle={90}
                            endAngle={-270}
                            strokeWidth={0}
                        >
                            {data.map((entry) => (
                                <Cell key={entry.name} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={((value: number | string | undefined, name: string | undefined) => [`${Number(value ?? 0)} trades`, name ?? '']) as never}
                            contentStyle={{
                                background: 'var(--bg-secondary)',
                                border: '1px solid var(--border)',
                                borderRadius: '8px',
                                fontSize: '12px',
                                color: 'var(--text-primary)',
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs font-bold font-mono-nums text-[var(--text-primary)]">
                        {(longs / (shorts || 1)).toFixed(1)}
                    </span>
                    <span className="text-[9px] text-[var(--text-muted)] uppercase">Ratio</span>
                </div>
            </div>
            <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
                    <span className="text-[var(--text-secondary)]">{longPct}% long</span>
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#ef4444]" />
                    <span className="text-[var(--text-secondary)]">{shortPct}% short</span>
                </span>
            </div>
        </div>
    );
}
