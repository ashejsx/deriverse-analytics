import type { Trade } from '@/types/trade';

export function calculateWinRate(trades: Trade[]): number {
    const closed = trades.filter((t) => t.status !== 'open');
    if (closed.length === 0) return 0;
    const wins = closed.filter((t) => t.realizedPnl > 0).length;
    return wins / closed.length;
}

export function calculateAvgWin(trades: Trade[]): number {
    const winners = trades.filter((t) => t.status !== 'open' && t.realizedPnl > 0);
    if (winners.length === 0) return 0;
    return winners.reduce((s, t) => s + t.realizedPnl, 0) / winners.length;
}

export function calculateAvgLoss(trades: Trade[]): number {
    const losers = trades.filter((t) => t.status !== 'open' && t.realizedPnl < 0);
    if (losers.length === 0) return 0;
    return losers.reduce((s, t) => s + t.realizedPnl, 0) / losers.length;
}

export function calculateProfitFactor(trades: Trade[]): number {
    const closed = trades.filter((t) => t.status !== 'open');
    const grossProfit = closed
        .filter((t) => t.realizedPnl > 0)
        .reduce((s, t) => s + t.realizedPnl, 0);
    const grossLoss = Math.abs(
        closed.filter((t) => t.realizedPnl < 0).reduce((s, t) => s + t.realizedPnl, 0)
    );
    if (grossLoss === 0) return grossProfit > 0 ? Infinity : 0;
    return grossProfit / grossLoss;
}

export function calculateAvgTradeDuration(trades: Trade[]): number {
    const withDuration = trades.filter(
        (t) => t.exitTimestamp !== null && t.status !== 'open'
    );
    if (withDuration.length === 0) return 0;
    const totalDuration = withDuration.reduce(
        (s, t) => s + ((t.exitTimestamp ?? 0) - t.entryTimestamp),
        0
    );
    return totalDuration / withDuration.length;
}

export function calculateLongShortRatio(trades: Trade[]): number {
    const longs = trades.filter((t) => t.direction === 'long').length;
    const shorts = trades.filter((t) => t.direction === 'short').length;
    if (shorts === 0) return longs > 0 ? Infinity : 1;
    return longs / shorts;
}

export function calculateLargestWinLoss(trades: Trade[]): { win: number; loss: number } {
    const closed = trades.filter((t) => t.status !== 'open');
    if (closed.length === 0) return { win: 0, loss: 0 };

    const pnls = closed.map((t) => t.realizedPnl);
    return {
        win: Math.max(0, ...pnls),
        loss: Math.min(0, ...pnls),
    };
}

export function calculateSharpeRatio(trades: Trade[], riskFreeRate = 0.04): number {
    const closed = trades.filter((t) => t.status !== 'open');
    if (closed.length < 2) return 0;

    const returns = closed.map((t) => t.realizedPnl);
    const avgReturn = returns.reduce((s, r) => s + r, 0) / returns.length;
    const variance =
        returns.reduce((s, r) => s + (r - avgReturn) ** 2, 0) / (returns.length - 1);
    const stdDev = Math.sqrt(variance);

    if (stdDev === 0) return 0;

    const annualizedReturn = avgReturn * 252;
    const annualizedStdDev = stdDev * Math.sqrt(252);

    return (annualizedReturn - riskFreeRate) / annualizedStdDev;
}

export function calculateTotalVolume(trades: Trade[]): number {
    return trades.reduce((s, t) => s + t.size * t.entryPrice, 0);
}

export function calculateTotalFees(trades: Trade[]): number {
    return trades.reduce((s, t) => s + t.fees.total, 0);
}
