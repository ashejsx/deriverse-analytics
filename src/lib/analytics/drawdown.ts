import type { Trade } from '@/types/trade';
import type { DrawdownPoint } from '@/types/analytics';

export function calculateDrawdownSeries(trades: Trade[]): DrawdownPoint[] {
    const sorted = [...trades]
        .filter((t) => t.status !== 'open')
        .sort((a, b) => (a.exitTimestamp ?? 0) - (b.exitTimestamp ?? 0));

    if (sorted.length === 0) return [];

    let cumPnl = 0;
    let peak = 0;
    const points: DrawdownPoint[] = [];

    for (const trade of sorted) {
        cumPnl += trade.realizedPnl;
        if (cumPnl > peak) peak = cumPnl;

        const drawdown = cumPnl - peak;
        const drawdownPercent = peak > 0 ? drawdown / peak : 0;

        points.push({
            timestamp: trade.exitTimestamp ?? trade.entryTimestamp,
            equity: cumPnl,
            drawdown,
            drawdownPercent,
        });
    }

    return points;
}

export function calculateMaxDrawdown(trades: Trade[]): { amount: number; percent: number } {
    const series = calculateDrawdownSeries(trades);
    if (series.length === 0) return { amount: 0, percent: 0 };

    let maxDD = 0;
    let maxDDPercent = 0;

    for (const point of series) {
        if (point.drawdown < maxDD) {
            maxDD = point.drawdown;
            maxDDPercent = point.drawdownPercent;
        }
    }

    return { amount: Math.abs(maxDD), percent: Math.abs(maxDDPercent) };
}

export function findDrawdownPeriods(
    trades: Trade[]
): { start: number; end: number; depth: number }[] {
    const series = calculateDrawdownSeries(trades);
    const periods: { start: number; end: number; depth: number }[] = [];

    let inDrawdown = false;
    let periodStart = 0;
    let maxDepth = 0;

    for (const point of series) {
        if (point.drawdown < 0 && !inDrawdown) {
            inDrawdown = true;
            periodStart = point.timestamp;
            maxDepth = point.drawdown;
        } else if (point.drawdown < 0 && inDrawdown) {
            maxDepth = Math.min(maxDepth, point.drawdown);
        } else if (point.drawdown >= 0 && inDrawdown) {
            inDrawdown = false;
            periods.push({ start: periodStart, end: point.timestamp, depth: Math.abs(maxDepth) });
            maxDepth = 0;
        }
    }

    if (inDrawdown && series.length > 0) {
        periods.push({
            start: periodStart,
            end: series[series.length - 1].timestamp,
            depth: Math.abs(maxDepth),
        });
    }

    return periods;
}
