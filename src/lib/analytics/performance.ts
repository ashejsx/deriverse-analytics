import type { Trade } from '@/types/trade';
import type { TimePerformance } from '@/types/analytics';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function buildPerformanceMap(
    trades: Trade[],
    keyFn: (date: Date) => string
): TimePerformance[] {
    const map = new Map<string, { pnl: number; total: number; wins: number }>();

    for (const trade of trades.filter((t) => t.status !== 'open')) {
        const date = new Date(trade.exitTimestamp ?? trade.entryTimestamp);
        const key = keyFn(date);
        const existing = map.get(key) ?? { pnl: 0, total: 0, wins: 0 };
        existing.pnl += trade.realizedPnl;
        existing.total += 1;
        if (trade.realizedPnl > 0) existing.wins += 1;
        map.set(key, existing);
    }

    return Array.from(map.entries()).map(([period, data]) => ({
        period,
        pnl: data.pnl,
        tradeCount: data.total,
        winRate: data.total > 0 ? data.wins / data.total : 0,
    }));
}

export function performanceByDayOfWeek(trades: Trade[]): TimePerformance[] {
    const result = buildPerformanceMap(trades, (d) => DAYS[d.getUTCDay()]);
    return DAYS.map(
        (day) => result.find((r) => r.period === day) ?? { period: day, pnl: 0, tradeCount: 0, winRate: 0 }
    );
}

export function performanceByHourOfDay(trades: Trade[]): TimePerformance[] {
    const result = buildPerformanceMap(trades, (d) => {
        const h = d.getUTCHours();
        return `${String(h).padStart(2, '0')}:00`;
    });
    return Array.from({ length: 24 }, (_, i) => {
        const period = `${String(i).padStart(2, '0')}:00`;
        return result.find((r) => r.period === period) ?? { period, pnl: 0, tradeCount: 0, winRate: 0 };
    });
}

export function performanceBySession(trades: Trade[]): TimePerformance[] {
    return buildPerformanceMap(trades, (d) => {
        const h = d.getUTCHours();
        if (h >= 0 && h < 8) return 'Asia';
        if (h >= 8 && h < 16) return 'Europe';
        return 'US';
    }).sort((a, b) => {
        const order = ['Asia', 'Europe', 'US'];
        return order.indexOf(a.period) - order.indexOf(b.period);
    });
}

export function performanceByMonth(trades: Trade[]): TimePerformance[] {
    return buildPerformanceMap(trades, (d) => {
        return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }).sort((a, b) => {
        return new Date(a.period).getTime() - new Date(b.period).getTime();
    });
}

export function getHeatmapData(
    trades: Trade[]
): { day: number; hour: number; pnl: number; count: number }[] {
    const grid: Map<string, { pnl: number; count: number }> = new Map();

    for (const trade of trades.filter((t) => t.status !== 'open')) {
        const date = new Date(trade.exitTimestamp ?? trade.entryTimestamp);
        const day = date.getUTCDay();
        const hour = date.getUTCHours();
        const key = `${day}-${hour}`;
        const existing = grid.get(key) ?? { pnl: 0, count: 0 };
        existing.pnl += trade.realizedPnl;
        existing.count += 1;
        grid.set(key, existing);
    }

    const result: { day: number; hour: number; pnl: number; count: number }[] = [];
    for (let day = 0; day < 7; day++) {
        for (let hour = 0; hour < 24; hour++) {
            const data = grid.get(`${day}-${hour}`) ?? { pnl: 0, count: 0 };
            result.push({ day, hour, ...data });
        }
    }

    return result;
}
