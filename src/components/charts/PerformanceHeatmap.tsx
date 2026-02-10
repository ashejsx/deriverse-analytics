'use client';

import { useMemo } from 'react';
import { getHeatmapData } from '@/lib/analytics/performance';
import { formatCurrency } from '@/lib/utils/format';
import type { Trade } from '@/types/trade';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}`);

function getHeatmapColor(pnl: number, maxAbsPnl: number): string {
    if (maxAbsPnl === 0) return 'var(--bg-tertiary)';
    const intensity = Math.min(1, Math.abs(pnl) / maxAbsPnl);

    if (pnl > 0) {
        const g = Math.round(100 + intensity * 155);
        return `rgba(34, ${g}, 94, ${0.15 + intensity * 0.7})`;
    } else if (pnl < 0) {
        const r = Math.round(100 + intensity * 139);
        return `rgba(${r}, 68, 68, ${0.15 + intensity * 0.7})`;
    }
    return 'var(--bg-tertiary)';
}

interface PerformanceHeatmapProps {
    trades: Trade[];
}

export function PerformanceHeatmap({ trades }: PerformanceHeatmapProps) {
    const { indexedData, maxAbsPnl } = useMemo(() => {
        const raw = getHeatmapData(trades);
        const maxAbsPnl = Math.max(...raw.map((d) => Math.abs(d.pnl)), 1);

        // Index by "day-hour" for O(1) lookups in the grid
        const indexedData = new Map<string, { pnl: number; count: number }>();
        for (const point of raw) {
            indexedData.set(`${point.day}-${point.hour}`, { pnl: point.pnl, count: point.count });
        }
        return { indexedData, maxAbsPnl };
    }, [trades]);

    return (
        <div className="overflow-x-auto">
            <div className="min-w-[700px]">
                {/* Hour labels */}
                <div className="flex ml-10 mb-1">
                    {HOURS.filter((_, i) => i % 3 === 0).map((h) => (
                        <div
                            key={h}
                            className="text-[10px] text-[var(--text-muted)] text-center"
                            style={{ width: `${(3 / 24) * 100}%` }}
                        >
                            {h}:00
                        </div>
                    ))}
                </div>

                {/* Grid */}
                {DAYS.map((day, dayIdx) => (
                    <div key={day} className="flex items-center gap-1 mb-0.5">
                        <div className="w-9 text-[10px] text-[var(--text-muted)] text-right pr-1 shrink-0">
                            {day}
                        </div>
                        <div className="flex-1 flex gap-0.5">
                            {HOURS.map((_, hourIdx) => {
                                const cell = indexedData.get(`${dayIdx}-${hourIdx}`);
                                const pnl = cell?.pnl ?? 0;
                                const count = cell?.count ?? 0;

                                return (
                                    <div
                                        key={hourIdx}
                                        className="flex-1 aspect-square rounded-sm transition-colors cursor-default group relative"
                                        style={{ backgroundColor: getHeatmapColor(pnl, maxAbsPnl) }}
                                        title={`${day} ${String(hourIdx).padStart(2, '0')}:00 — ${formatCurrency(pnl)} (${count} trades)`}
                                    >
                                        <div className="absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded bg-[var(--bg-primary)] border border-[var(--border)] text-[10px] text-[var(--text-primary)] whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-lg">
                                            <div>{formatCurrency(pnl)}</div>
                                            <div className="text-[var(--text-muted)]">{count} trades</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}

                {/* Legend */}
                <div className="flex items-center justify-center gap-4 mt-3">
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-sm bg-[rgba(239,68,68,0.7)]" />
                        <span className="text-[10px] text-[var(--text-muted)]">Loss</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-sm bg-[var(--bg-tertiary)]" />
                        <span className="text-[10px] text-[var(--text-muted)]">No trades</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-sm bg-[rgba(34,197,94,0.7)]" />
                        <span className="text-[10px] text-[var(--text-muted)]">Profit</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
