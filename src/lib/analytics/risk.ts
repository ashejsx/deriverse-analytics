import type { Trade } from '@/types/trade';
import {
    calculateWinRate,
    calculateProfitFactor,
    calculateAvgWin,
    calculateAvgLoss,
} from './metrics';
import { calculateMaxDrawdown } from './drawdown';

export function calculateRiskHealthScore(trades: Trade[]): number {
    const closed = trades.filter((t) => t.status !== 'open');
    if (closed.length < 5) return 50;

    const winRate = calculateWinRate(closed);
    const profitFactor = calculateProfitFactor(closed);
    const avgWin = calculateAvgWin(closed);
    const avgLoss = Math.abs(calculateAvgLoss(closed));
    const { percent: maxDDPercent } = calculateMaxDrawdown(closed);

    // Win rate contribution (20%) — 50% is baseline, scale 0-100
    const winRateScore = Math.min(100, Math.max(0, winRate * 200));

    // Profit factor contribution (20%) — 1.5 is good, 2.5+ is excellent
    const pfScore = Math.min(100, Math.max(0, (profitFactor / 2.5) * 100));

    // Max drawdown contribution (25%) — lower is better, >30% is bad
    const ddScore = Math.min(100, Math.max(0, 100 - Math.abs(maxDDPercent) * 300));

    // Win/Loss ratio (15%) — higher is better
    const winLossRatio = avgLoss > 0 ? avgWin / avgLoss : avgWin > 0 ? 3 : 1;
    const wlScore = Math.min(100, Math.max(0, (winLossRatio / 3) * 100));

    // Trade frequency consistency (10%)
    const timestamps = closed.map((t) => t.exitTimestamp ?? t.entryTimestamp).sort();
    const gaps: number[] = [];
    for (let i = 1; i < timestamps.length; i++) {
        gaps.push(timestamps[i] - timestamps[i - 1]);
    }
    const avgGap = gaps.length > 0 ? gaps.reduce((s, g) => s + g, 0) / gaps.length : 0;
    const gapVariance =
        gaps.length > 0
            ? gaps.reduce((s, g) => s + (g - avgGap) ** 2, 0) / gaps.length
            : 0;
    const gapStdDev = Math.sqrt(gapVariance);
    const cv = avgGap > 0 ? gapStdDev / avgGap : 1;
    const consistencyScore = Math.min(100, Math.max(0, 100 - cv * 50));

    // Largest loss vs average position (10%)
    const pnls = closed.map((t) => t.realizedPnl);
    const largestLoss = Math.abs(Math.min(0, ...pnls));
    const avgPositionSize = closed.reduce((s, t) => s + t.size * t.entryPrice, 0) / closed.length;
    const lossRatio = avgPositionSize > 0 ? largestLoss / avgPositionSize : 0;
    const lossScore = Math.min(100, Math.max(0, 100 - lossRatio * 200));

    const composite =
        winRateScore * 0.2 +
        pfScore * 0.2 +
        ddScore * 0.25 +
        wlScore * 0.15 +
        consistencyScore * 0.1 +
        lossScore * 0.1;

    return Math.round(Math.min(100, Math.max(0, composite)));
}

export function getRiskLabel(score: number): string {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    if (score >= 20) return 'Poor';
    return 'Critical';
}

export function getRiskColor(score: number): string {
    if (score >= 80) return '#22c55e';
    if (score >= 60) return '#84cc16';
    if (score >= 40) return '#f59e0b';
    if (score >= 20) return '#f97316';
    return '#ef4444';
}
