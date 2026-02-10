import { describe, it, expect } from 'vitest';
import type { Trade } from '@/types/trade';
import { generateMockTrades } from '@/data/mock/generator';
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

// Reusable fixture — seeded generator is deterministic so
// every test run sees the exact same trade set.
const ALL_TRADES = generateMockTrades();
const CLOSED = ALL_TRADES.filter((t) => t.status !== 'open');

describe('metrics', () => {
    describe('calculateWinRate', () => {
        it('returns 0 when given an empty array', () => {
            expect(calculateWinRate([])).toBe(0);
        });

        it('calculates win rate correctly against known mock data', () => {
            const rate = calculateWinRate(CLOSED);
            // The seeded mock data with 48% target win rate should land close
            expect(rate).toBeGreaterThan(0.3);
            expect(rate).toBeLessThan(0.7);
        });

        it('returns 1.0 when every trade is a winner', () => {
            const winners: Trade[] = [
                makeTrade({ realizedPnl: 100, status: 'closed' }),
                makeTrade({ realizedPnl: 50, status: 'closed' }),
            ];
            expect(calculateWinRate(winners)).toBe(1);
        });

        it('ignores open trades', () => {
            const trades: Trade[] = [
                makeTrade({ realizedPnl: -10, status: 'open' }),
                makeTrade({ realizedPnl: 100, status: 'closed' }),
            ];
            // Only the closed one counts
            expect(calculateWinRate(trades)).toBe(1);
        });
    });

    describe('calculateAvgWin / calculateAvgLoss', () => {
        it('returns 0 when there are no winners or losers', () => {
            expect(calculateAvgWin([])).toBe(0);
            expect(calculateAvgLoss([])).toBe(0);
        });

        it('correctly averages winning P&L', () => {
            const trades: Trade[] = [
                makeTrade({ realizedPnl: 100, status: 'closed' }),
                makeTrade({ realizedPnl: 200, status: 'closed' }),
                makeTrade({ realizedPnl: -50, status: 'closed' }),
            ];
            expect(calculateAvgWin(trades)).toBe(150);
        });

        it('correctly averages losing P&L (returns negative)', () => {
            const trades: Trade[] = [
                makeTrade({ realizedPnl: 100, status: 'closed' }),
                makeTrade({ realizedPnl: -20, status: 'closed' }),
                makeTrade({ realizedPnl: -40, status: 'closed' }),
            ];
            expect(calculateAvgLoss(trades)).toBe(-30);
        });
    });

    describe('calculateProfitFactor', () => {
        it('returns 0 when there is no data', () => {
            expect(calculateProfitFactor([])).toBe(0);
        });

        it('returns Infinity when there are no losses', () => {
            const trades: Trade[] = [
                makeTrade({ realizedPnl: 100, status: 'closed' }),
            ];
            expect(calculateProfitFactor(trades)).toBe(Infinity);
        });

        it('computes gross profit / gross loss correctly', () => {
            const trades: Trade[] = [
                makeTrade({ realizedPnl: 200, status: 'closed' }),
                makeTrade({ realizedPnl: -100, status: 'closed' }),
            ];
            expect(calculateProfitFactor(trades)).toBe(2);
        });
    });

    describe('calculateAvgTradeDuration', () => {
        it('returns 0 for empty input', () => {
            expect(calculateAvgTradeDuration([])).toBe(0);
        });

        it('calculates average from entry/exit timestamps', () => {
            const trades: Trade[] = [
                makeTrade({ entryTimestamp: 1000, exitTimestamp: 2000, status: 'closed' }),
                makeTrade({ entryTimestamp: 3000, exitTimestamp: 5000, status: 'closed' }),
            ];
            // (1000 + 2000) / 2 = 1500
            expect(calculateAvgTradeDuration(trades)).toBe(1500);
        });
    });

    describe('calculateLongShortRatio', () => {
        it('handles all-longs gracefully', () => {
            const trades: Trade[] = [
                makeTrade({ direction: 'long' }),
                makeTrade({ direction: 'long' }),
            ];
            expect(calculateLongShortRatio(trades)).toBe(Infinity);
        });

        it('returns correct ratio', () => {
            const trades: Trade[] = [
                makeTrade({ direction: 'long' }),
                makeTrade({ direction: 'short' }),
                makeTrade({ direction: 'long' }),
            ];
            expect(calculateLongShortRatio(trades)).toBe(2);
        });
    });

    describe('calculateLargestWinLoss', () => {
        it('returns zeroes for empty input', () => {
            expect(calculateLargestWinLoss([])).toEqual({ win: 0, loss: 0 });
        });

        it('finds largest win and largest loss', () => {
            const trades: Trade[] = [
                makeTrade({ realizedPnl: 50, status: 'closed' }),
                makeTrade({ realizedPnl: 300, status: 'closed' }),
                makeTrade({ realizedPnl: -120, status: 'closed' }),
                makeTrade({ realizedPnl: -10, status: 'closed' }),
            ];
            const { win, loss } = calculateLargestWinLoss(trades);
            expect(win).toBe(300);
            expect(loss).toBe(-120);
        });
    });

    describe('calculateSharpeRatio', () => {
        it('returns 0 for fewer than 2 trades', () => {
            expect(calculateSharpeRatio([])).toBe(0);
            expect(calculateSharpeRatio([makeTrade({ status: 'closed' })])).toBe(0);
        });

        it('returns a numeric value for the mock dataset', () => {
            const ratio = calculateSharpeRatio(CLOSED);
            expect(typeof ratio).toBe('number');
            expect(Number.isFinite(ratio)).toBe(true);
        });
    });

    describe('calculateTotalVolume', () => {
        it('sums size × entryPrice', () => {
            const trades: Trade[] = [
                makeTrade({ size: 2, entryPrice: 100 }),
                makeTrade({ size: 5, entryPrice: 200 }),
            ];
            expect(calculateTotalVolume(trades)).toBe(1200);
        });
    });

    describe('calculateTotalFees', () => {
        it('sums all fee totals', () => {
            const trades: Trade[] = [
                makeTrade({ fees: { entry: 1, exit: 2, funding: 0.5, total: 3.5 } }),
                makeTrade({ fees: { entry: 0.5, exit: 1, funding: 0.2, total: 1.7 } }),
            ];
            expect(calculateTotalFees(trades)).toBeCloseTo(5.2, 5);
        });
    });
});


// ----- helpers -----

let _id = 0;

/** Minimal Trade stub for unit tests. Override just the fields you need. */
function makeTrade(overrides: Partial<Trade> = {}): Trade {
    _id += 1;
    return {
        id: `test-${_id}`,
        symbol: 'SOL-PERP',
        marketType: 'perpetual',
        direction: 'long',
        status: 'closed',
        orderType: 'market',
        entryPrice: 100,
        exitPrice: 105,
        size: 1,
        leverage: 1,
        entryTimestamp: Date.now() - 3600_000,
        exitTimestamp: Date.now(),
        realizedPnl: 5,
        unrealizedPnl: 0,
        fees: { entry: 0.05, exit: 0.05, funding: 0, total: 0.1 },
        liquidationPrice: null,
        txSignature: 'mock-sig',
        ...overrides,
    };
}
