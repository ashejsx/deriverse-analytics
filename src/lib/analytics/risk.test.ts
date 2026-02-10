import { describe, it, expect } from 'vitest';
import type { Trade } from '@/types/trade';
import { calculateRiskHealthScore, getRiskLabel, getRiskColor } from '@/lib/analytics/risk';
import { generateMockTrades } from '@/data/mock/generator';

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

describe('risk', () => {
    describe('calculateRiskHealthScore', () => {
        it('returns 50 when fewer than 5 trades exist', () => {
            const trades = [
                makeTrade({ realizedPnl: 10 }),
                makeTrade({ realizedPnl: -5 }),
            ];
            expect(calculateRiskHealthScore(trades)).toBe(50);
        });

        it('returns a score between 0 and 100 for the mock dataset', () => {
            const trades = generateMockTrades().filter((t) => t.status !== 'open');
            const score = calculateRiskHealthScore(trades);
            expect(score).toBeGreaterThanOrEqual(0);
            expect(score).toBeLessThanOrEqual(100);
        });

        it('produces a higher score for all-winning consistent trades', () => {
            const now = Date.now();
            const winners: Trade[] = Array.from({ length: 10 }, (_, i) =>
                makeTrade({
                    realizedPnl: 100,
                    entryTimestamp: now - (10 - i) * 86400_000,
                    exitTimestamp: now - (10 - i) * 86400_000 + 3600_000,
                    size: 1,
                    entryPrice: 100,
                })
            );
            const score = calculateRiskHealthScore(winners);
            expect(score).toBeGreaterThan(60); // should be healthy
        });
    });

    describe('getRiskLabel', () => {
        it('maps score ranges to the right labels', () => {
            expect(getRiskLabel(90)).toBe('Excellent');
            expect(getRiskLabel(70)).toBe('Good');
            expect(getRiskLabel(45)).toBe('Fair');
            expect(getRiskLabel(25)).toBe('Poor');
            expect(getRiskLabel(10)).toBe('Critical');
        });
    });

    describe('getRiskColor', () => {
        it('returns green for high scores', () => {
            expect(getRiskColor(85)).toBe('#22c55e');
        });

        it('returns red for very low scores', () => {
            expect(getRiskColor(15)).toBe('#ef4444');
        });
    });
});
