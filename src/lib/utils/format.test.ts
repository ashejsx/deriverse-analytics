import { describe, it, expect } from 'vitest';
import { formatCurrency, formatPnl, formatPercent, formatNumber, formatPrice, formatDuration, formatDate, formatDateTime, truncateAddress } from '@/lib/utils/format';

describe('format utilities', () => {
    describe('formatCurrency', () => {
        it('formats millions', () => {
            expect(formatCurrency(2_500_000)).toBe('$2.5M');
        });

        it('formats thousands', () => {
            expect(formatCurrency(15_400)).toBe('$15.4K');
        });

        it('formats small values with default 2 decimals', () => {
            expect(formatCurrency(42.567)).toBe('$42.57');
        });

        it('handles negative values', () => {
            expect(formatCurrency(-5_000)).toBe('-$5.0K');
        });
    });

    describe('formatPnl', () => {
        it('prepends + to positive values', () => {
            expect(formatPnl(100)).toMatch(/^\+/);
        });

        it('no + for negative values', () => {
            expect(formatPnl(-100)).not.toMatch(/^\+/);
        });
    });

    describe('formatPercent', () => {
        it('converts decimal to percent with sign', () => {
            expect(formatPercent(0.125)).toBe('+12.5%');
            expect(formatPercent(-0.03)).toBe('-3.0%');
        });
    });

    describe('formatNumber', () => {
        it('formats large numbers with abbreviation', () => {
            expect(formatNumber(3_200_000)).toBe('3.2M');
            expect(formatNumber(8_700)).toBe('8.7K');
        });

        it('formats small numbers with decimals', () => {
            expect(formatNumber(42.789)).toBe('42.79');
        });
    });

    describe('formatPrice', () => {
        it('uses 2 decimals for > $1000', () => {
            expect(formatPrice(98500)).toBe('$98500.00');
        });

        it('uses 4 decimals for $1-$999', () => {
            expect(formatPrice(148.5)).toBe('$148.5000');
        });

        it('uses 8 decimals for sub-dollar', () => {
            expect(formatPrice(0.000032)).toBe('$0.00003200');
        });
    });

    describe('formatDuration', () => {
        it('formats days and hours', () => {
            expect(formatDuration(90_000_000)).toBe('1d 1h');
        });

        it('formats hours and minutes', () => {
            expect(formatDuration(5_400_000)).toBe('1h 30m');
        });

        it('formats minutes', () => {
            expect(formatDuration(120_000)).toBe('2m');
        });

        it('formats seconds', () => {
            expect(formatDuration(15_000)).toBe('15s');
        });
    });

    describe('formatDate / formatDateTime', () => {
        it('returns a readable date string', () => {
            const ts = new Date('2025-03-15T10:30:00Z').getTime();
            const result = formatDate(ts);
            expect(result).toContain('Mar');
            expect(result).toContain('15');
        });
    });

    describe('truncateAddress', () => {
        it('truncates a long address', () => {
            const address = '7EcDhSYGxXyscszYEp35KHN8vvw3svAuLKTzXwCFLtV';
            const result = truncateAddress(address);
            expect(result).toBe('7EcD...FLtV');
        });
    });
});
