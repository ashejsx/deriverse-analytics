import { describe, it, expect } from 'vitest';
import type { Trade } from '@/types/trade';
import { calculateTotalPnl, calculateCumulativePnl, calculateDailyPnl, calculatePnlBySymbol } from '@/lib/analytics/pnl';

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
        realizedPnl: 10,
        unrealizedPnl: 0,
        fees: { entry: 0.05, exit: 0.05, funding: 0, total: 0.1 },
        liquidationPrice: null,
        txSignature: 'test-sig',
        ...overrides,
    };
}

describe('pnl', () => {
    describe('calculateTotalPnl', () => {
        it('returns 0 for empty trades', () => {
            expect(calculateTotalPnl([])).toBe(0);
        });

        it('sums all realizedPnl values', () => {
            const trades = [
                makeTrade({ realizedPnl: 50 }),
                makeTrade({ realizedPnl: -20 }),
                makeTrade({ realizedPnl: 30 }),
            ];
            expect(calculateTotalPnl(trades)).toBe(60);
        });
    });

    describe('calculateCumulativePnl', () => {
        it('returns empty for no trades', () => {
            expect(calculateCumulativePnl([])).toEqual([]);
        });

        it('accumulates P&L in exit-time order', () => {
            const now = Date.now();
            const trades = [
                makeTrade({ realizedPnl: 10, exitTimestamp: now - 2000, status: 'closed' }),
                makeTrade({ realizedPnl: -5, exitTimestamp: now - 1000, status: 'closed' }),
                makeTrade({ realizedPnl: 20, exitTimestamp: now, status: 'closed' }),
            ];
            const result = calculateCumulativePnl(trades);
            expect(result).toHaveLength(3);
            expect(result[0].cumulativePnl).toBe(10);
            expect(result[1].cumulativePnl).toBe(5);
            expect(result[2].cumulativePnl).toBe(25);
        });

        it('skips open trades', () => {
            const trades = [
                makeTrade({ realizedPnl: 10, status: 'closed', exitTimestamp: Date.now() }),
                makeTrade({ realizedPnl: 999, status: 'open', exitTimestamp: null }),
            ];
            expect(calculateCumulativePnl(trades)).toHaveLength(1);
        });
    });

    describe('calculateDailyPnl', () => {
        it('groups trades by calendar day', () => {
            // Two trades on the same day
            const day = new Date('2025-06-15T12:00:00Z').getTime();
            const trades = [
                makeTrade({ realizedPnl: 10, exitTimestamp: day, status: 'closed' }),
                makeTrade({ realizedPnl: 20, exitTimestamp: day + 3600_000, status: 'closed' }),
            ];
            const result = calculateDailyPnl(trades);
            expect(result).toHaveLength(1);
            expect(result[0].dailyPnl).toBe(30);
            expect(result[0].cumulativePnl).toBe(30);
        });
    });

    describe('calculatePnlBySymbol', () => {
        it('groups P&L per symbol', () => {
            const trades = [
                makeTrade({ symbol: 'SOL-PERP', realizedPnl: 100 }),
                makeTrade({ symbol: 'BTC-PERP', realizedPnl: -50 }),
                makeTrade({ symbol: 'SOL-PERP', realizedPnl: 25 }),
            ];
            const result = calculatePnlBySymbol(trades);
            expect(result['SOL-PERP']).toBe(125);
            expect(result['BTC-PERP']).toBe(-50);
        });
    });
});
