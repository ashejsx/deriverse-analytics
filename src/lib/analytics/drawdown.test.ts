import { describe, it, expect } from 'vitest';
import type { Trade } from '@/types/trade';
import { calculateDrawdownSeries, calculateMaxDrawdown, findDrawdownPeriods } from '@/lib/analytics/drawdown';

function makeTrade(overrides: Partial<Trade> = {}): Trade {
    return {
        id: `t-${Math.random().toString(36).slice(2)}`,
        symbol: 'SOL-PERP',
        marketType: 'perpetual',
        direction: 'long',
        status: 'closed',
        orderType: 'market',
        entryPrice: 100,
        exitPrice: 105,
        size: 1,
        leverage: 1,
        entryTimestamp: Date.now() - 86400_000,
        exitTimestamp: Date.now(),
        realizedPnl: 0,
        unrealizedPnl: 0,
        fees: { entry: 0, exit: 0, funding: 0, total: 0 },
        liquidationPrice: null,
        txSignature: 'test-sig',
        ...overrides,
    };
}

describe('drawdown', () => {
    describe('calculateDrawdownSeries', () => {
        it('returns empty for no trades', () => {
            expect(calculateDrawdownSeries([])).toEqual([]);
        });

        it('shows zero drawdown when equity only goes up', () => {
            const trades = [
                makeTrade({ realizedPnl: 10, exitTimestamp: 1000, status: 'closed' }),
                makeTrade({ realizedPnl: 20, exitTimestamp: 2000, status: 'closed' }),
            ];
            const series = calculateDrawdownSeries(trades);
            expect(series.every((p) => p.drawdown === 0)).toBe(true);
        });

        it('correctly calculates drawdown from peak', () => {
            const trades = [
                makeTrade({ realizedPnl: 100, exitTimestamp: 1000, status: 'closed' }),
                makeTrade({ realizedPnl: -40, exitTimestamp: 2000, status: 'closed' }),
            ];
            const series = calculateDrawdownSeries(trades);
            // Peak is 100, then equity becomes 60, so drawdown = -40
            expect(series[1].drawdown).toBe(-40);
            expect(series[1].drawdownPercent).toBeCloseTo(-0.4, 5);
        });
    });

    describe('calculateMaxDrawdown', () => {
        it('returns zeroes with no trades', () => {
            expect(calculateMaxDrawdown([])).toEqual({ amount: 0, percent: 0 });
        });

        it('finds the deepest drawdown', () => {
            const trades = [
                makeTrade({ realizedPnl: 200, exitTimestamp: 1000, status: 'closed' }),
                makeTrade({ realizedPnl: -80, exitTimestamp: 2000, status: 'closed' }),
                makeTrade({ realizedPnl: 50, exitTimestamp: 3000, status: 'closed' }),
                makeTrade({ realizedPnl: -100, exitTimestamp: 4000, status: 'closed' }),
            ];
            const result = calculateMaxDrawdown(trades);
            // After trade 4: cum = 200 - 80 + 50 - 100 = 70, peak = 200, drawdown = -130
            // But actually peak after trade 1 = 200, after trade 2 cum = 120 -> dd = -80
            // after trade 3 cum = 170, peak still 200, dd = -30
            // after trade 4 cum = 70, peak still 200, dd = -130
            expect(result.amount).toBe(130);
        });
    });

    describe('findDrawdownPeriods', () => {
        it('returns empty when no drawdown occurs', () => {
            const trades = [
                makeTrade({ realizedPnl: 10, exitTimestamp: 1000, status: 'closed' }),
                makeTrade({ realizedPnl: 10, exitTimestamp: 2000, status: 'closed' }),
            ];
            expect(findDrawdownPeriods(trades)).toEqual([]);
        });

        it('identifies drawdown periods with start, end, and depth', () => {
            const trades = [
                makeTrade({ realizedPnl: 100, exitTimestamp: 1000, status: 'closed' }),
                makeTrade({ realizedPnl: -50, exitTimestamp: 2000, status: 'closed' }),
                makeTrade({ realizedPnl: -30, exitTimestamp: 3000, status: 'closed' }),
                makeTrade({ realizedPnl: 100, exitTimestamp: 4000, status: 'closed' }),
            ];
            const periods = findDrawdownPeriods(trades);
            // Drawdown starts at trade 2, deepens at trade 3, recovers at trade 4
            expect(periods).toHaveLength(1);
            expect(periods[0].start).toBe(2000);
            expect(periods[0].end).toBe(4000);
            expect(periods[0].depth).toBe(80);
        });
    });
});
