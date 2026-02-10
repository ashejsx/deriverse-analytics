export const SYMBOLS = [
    { symbol: 'SOL-PERP', marketType: 'perpetual' as const, basePrice: 148 },
    { symbol: 'BTC-PERP', marketType: 'perpetual' as const, basePrice: 97500 },
    { symbol: 'ETH-PERP', marketType: 'perpetual' as const, basePrice: 3450 },
    { symbol: 'SOL/USDC', marketType: 'spot' as const, basePrice: 148 },
    { symbol: 'BONK-PERP', marketType: 'perpetual' as const, basePrice: 0.000032 },
    { symbol: 'JUP-PERP', marketType: 'perpetual' as const, basePrice: 1.25 },
] as const;

export type SupportedSymbol = (typeof SYMBOLS)[number]['symbol'];
