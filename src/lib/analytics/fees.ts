import type { Trade } from '@/types/trade';
import type { FeeBreakdown } from '@/types/analytics';
import type { OrderType } from '@/types/trade';

export function calculateFeeBreakdown(trades: Trade[]): FeeBreakdown {
    const closed = trades.filter((t) => t.status !== 'open');

    const entryFees = closed.reduce((s, t) => s + t.fees.entry, 0);
    const exitFees = closed.reduce((s, t) => s + t.fees.exit, 0);
    const fundingFees = closed.reduce((s, t) => s + Math.abs(t.fees.funding), 0);

    const feesBySymbol: Record<string, number> = {};
    for (const trade of closed) {
        feesBySymbol[trade.symbol] = (feesBySymbol[trade.symbol] ?? 0) + trade.fees.total;
    }

    const feesByOrderType: Record<OrderType, number> = {
        market: 0,
        limit: 0,
        stop_market: 0,
        stop_limit: 0,
    };
    for (const trade of closed) {
        feesByOrderType[trade.orderType] += trade.fees.total;
    }

    return {
        entryFees,
        exitFees,
        fundingFees,
        totalFees: entryFees + exitFees + fundingFees,
        feesBySymbol,
        feesByOrderType,
    };
}

export function calculateCumulativeFees(
    trades: Trade[]
): { timestamp: number; cumFees: number }[] {
    const sorted = [...trades]
        .filter((t) => t.status !== 'open')
        .sort((a, b) => (a.exitTimestamp ?? 0) - (b.exitTimestamp ?? 0));

    let cumFees = 0;
    return sorted.map((t) => {
        cumFees += t.fees.total;
        return {
            timestamp: t.exitTimestamp ?? t.entryTimestamp,
            cumFees,
        };
    });
}
