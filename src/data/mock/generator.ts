import type { Trade, TradeDirection, TradeStatus, OrderType, MarketType } from '@/types/trade';
import { SYMBOLS } from './symbols';

const SEED = 42;
const TRADE_COUNT = 247;
const TIME_SPAN_DAYS = 90;
const WIN_RATE = 0.48;
const AVG_WIN_MULTIPLIER = 1.8;
const MAX_LEVERAGE = 20;
const BASE_POSITION_SIZE = 100;
const TAKER_FEE = 0.0005;
const MAKER_FEE = 0.0002;

class SeededRandom {
    private state: number;

    constructor(seed: number) {
        this.state = seed;
    }

    next(): number {
        this.state = (this.state * 1664525 + 1013904223) & 0xffffffff;
        return (this.state >>> 0) / 0xffffffff;
    }

    range(min: number, max: number): number {
        return min + this.next() * (max - min);
    }

    int(min: number, max: number): number {
        return Math.floor(this.range(min, max + 1));
    }

    pick<T>(arr: readonly T[]): T {
        return arr[this.int(0, arr.length - 1)];
    }

    gaussian(): number {
        const u1 = this.next();
        const u2 = this.next();
        return Math.sqrt(-2 * Math.log(u1 || 0.001)) * Math.cos(2 * Math.PI * u2);
    }
}

function generateTxSignature(rng: SeededRandom): string {
    const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    let sig = '';
    for (let i = 0; i < 88; i++) {
        sig += chars[rng.int(0, chars.length - 1)];
    }
    return sig;
}

function generateTradeId(rng: SeededRandom): string {
    const hex = '0123456789abcdef';
    let id = '';
    for (let i = 0; i < 16; i++) {
        id += hex[rng.int(0, 15)];
    }
    return id;
}

export function generateMockTrades(): Trade[] {
    const rng = new SeededRandom(SEED);
    const trades: Trade[] = [];
    const now = Date.now();
    const startTime = now - TIME_SPAN_DAYS * 24 * 60 * 60 * 1000;

    for (let i = 0; i < TRADE_COUNT; i++) {
        const symbolData = rng.pick(SYMBOLS);
        const direction: TradeDirection = rng.next() > 0.45 ? 'long' : 'short';
        const isWin = rng.next() < WIN_RATE;
        const isLiquidated = !isWin && rng.next() < 0.05;

        const leverage = symbolData.marketType === 'perpetual'
            ? rng.pick([1, 2, 3, 5, 10, 15, 20].filter(l => l <= MAX_LEVERAGE))
            : 1;

        const priceVolatility = symbolData.basePrice * rng.range(0.005, 0.04);
        const entryPrice = symbolData.basePrice + rng.gaussian() * priceVolatility;

        const pnlPercent = isWin
            ? rng.range(0.005, 0.08) * AVG_WIN_MULTIPLIER
            : isLiquidated
                ? -1 / leverage
                : -rng.range(0.003, 0.06);

        const priceChange = entryPrice * pnlPercent * (direction === 'long' ? 1 : -1);
        const exitPrice = entryPrice + priceChange;

        const positionSize = BASE_POSITION_SIZE * rng.range(0.5, 4) * leverage;
        const size = positionSize / entryPrice;

        const entryTimestamp = startTime + rng.range(0, TIME_SPAN_DAYS * 24 * 60 * 60 * 1000);
        const tradeDuration = rng.range(300_000, 86_400_000);
        const exitTimestamp = entryTimestamp + tradeDuration;

        const orderTypes: OrderType[] = ['market', 'limit', 'stop_market', 'stop_limit'];
        const orderWeights = [0.45, 0.30, 0.15, 0.10];
        const orderRoll = rng.next();
        let cumWeight = 0;
        let orderType: OrderType = 'market';
        for (let j = 0; j < orderTypes.length; j++) {
            cumWeight += orderWeights[j];
            if (orderRoll < cumWeight) {
                orderType = orderTypes[j];
                break;
            }
        }

        const feeRate = orderType === 'limit' ? MAKER_FEE : TAKER_FEE;
        const notional = size * entryPrice;
        const entryFee = notional * feeRate;
        const exitFee = size * Math.abs(exitPrice) * feeRate;
        const fundingFee = symbolData.marketType === 'perpetual'
            ? notional * rng.range(-0.003, 0.003) * (tradeDuration / 86_400_000)
            : 0;

        const grossPnl = direction === 'long'
            ? (exitPrice - entryPrice) * size
            : (entryPrice - exitPrice) * size;

        const realizedPnl = grossPnl - entryFee - exitFee - Math.abs(fundingFee);

        const status: TradeStatus = isLiquidated ? 'liquidated' : 'closed';

        const liquidationPrice = symbolData.marketType === 'perpetual' && leverage > 1
            ? direction === 'long'
                ? entryPrice * (1 - 0.9 / leverage)
                : entryPrice * (1 + 0.9 / leverage)
            : null;

        trades.push({
            id: generateTradeId(rng),
            symbol: symbolData.symbol,
            marketType: symbolData.marketType as MarketType,
            direction,
            status,
            orderType,
            entryPrice: Math.abs(entryPrice),
            exitPrice: Math.abs(exitPrice),
            size: Math.abs(size),
            leverage,
            entryTimestamp,
            exitTimestamp,
            realizedPnl,
            unrealizedPnl: 0,
            fees: {
                entry: entryFee,
                exit: exitFee,
                funding: fundingFee,
                total: entryFee + exitFee + Math.abs(fundingFee),
            },
            liquidationPrice,
            txSignature: generateTxSignature(rng),
        });
    }

    return trades.sort((a, b) => a.entryTimestamp - b.entryTimestamp);
}
