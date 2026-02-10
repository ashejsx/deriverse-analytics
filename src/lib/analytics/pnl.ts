import type { Trade } from '@/types/trade';
import type { PnlDataPoint } from '@/types/analytics';

export function calculateTotalPnl(trades: Trade[]): number {
    return trades.reduce((sum, t) => sum + t.realizedPnl, 0);
}

export function calculateCumulativePnl(trades: Trade[]): PnlDataPoint[] {
    const sorted = [...trades]
        .filter((t) => t.status !== 'open')
        .sort((a, b) => (a.exitTimestamp ?? 0) - (b.exitTimestamp ?? 0));

    let cumulative = 0;
    return sorted.map((trade) => {
        cumulative += trade.realizedPnl;
        return {
            timestamp: trade.exitTimestamp ?? trade.entryTimestamp,
            cumulativePnl: cumulative,
            dailyPnl: trade.realizedPnl,
        };
    });
}

export function calculateDailyPnl(trades: Trade[]): PnlDataPoint[] {
    const daily = new Map<string, number>();
    const sorted = [...trades]
        .filter((t) => t.status !== 'open')
        .sort((a, b) => (a.exitTimestamp ?? 0) - (b.exitTimestamp ?? 0));

    for (const trade of sorted) {
        const ts = trade.exitTimestamp ?? trade.entryTimestamp;
        const dateKey = new Date(ts).toISOString().split('T')[0];
        daily.set(dateKey, (daily.get(dateKey) ?? 0) + trade.realizedPnl);
    }

    let cumulative = 0;
    return Array.from(daily.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([dateStr, dailyPnl]) => {
            cumulative += dailyPnl;
            return {
                timestamp: new Date(dateStr).getTime(),
                cumulativePnl: cumulative,
                dailyPnl,
            };
        });
}

export function calculatePnlBySymbol(trades: Trade[]): Record<string, number> {
    const result: Record<string, number> = {};
    for (const trade of trades) {
        result[trade.symbol] = (result[trade.symbol] ?? 0) + trade.realizedPnl;
    }
    return result;
}
