'use client';

import { useMemo } from 'react';
import type { Trade } from '@/types/trade';
import type { PortfolioMetrics } from '@/types/analytics';
import { calculateTotalPnl } from '@/lib/analytics/pnl';
import {
    calculateWinRate,
    calculateAvgWin,
    calculateAvgLoss,
    calculateProfitFactor,
    calculateAvgTradeDuration,
    calculateLongShortRatio,
    calculateLargestWinLoss,
    calculateSharpeRatio,
    calculateTotalVolume,
    calculateTotalFees,
} from '@/lib/analytics/metrics';
import { calculateMaxDrawdown } from '@/lib/analytics/drawdown';
import { calculateRiskHealthScore } from '@/lib/analytics/risk';

export function usePortfolioMetrics(trades: Trade[]): PortfolioMetrics {
    return useMemo(() => {
        const closed = trades.filter((t) => t.status !== 'open');
        const totalPnl = calculateTotalPnl(closed);
        const totalVolume = calculateTotalVolume(closed);
        const { win, loss } = calculateLargestWinLoss(closed);
        const { amount: maxDrawdown, percent: maxDrawdownPercent } = calculateMaxDrawdown(closed);
        const winRate = calculateWinRate(closed);

        return {
            totalPnl,
            totalPnlPercent: totalVolume > 0 ? totalPnl / totalVolume : 0,
            winRate,
            lossRate: 1 - winRate,
            totalTrades: closed.length,
            winningTrades: closed.filter((t) => t.realizedPnl > 0).length,
            losingTrades: closed.filter((t) => t.realizedPnl <= 0).length,
            avgWin: calculateAvgWin(closed),
            avgLoss: calculateAvgLoss(closed),
            largestWin: win,
            largestLoss: loss,
            profitFactor: calculateProfitFactor(closed),
            avgTradeDuration: calculateAvgTradeDuration(closed),
            longShortRatio: calculateLongShortRatio(closed),
            totalVolume,
            totalFees: calculateTotalFees(closed),
            maxDrawdown,
            maxDrawdownPercent,
            sharpeRatio: calculateSharpeRatio(closed),
            riskHealthScore: calculateRiskHealthScore(closed),
        };
    }, [trades]);
}
