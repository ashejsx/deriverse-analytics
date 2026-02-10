export const APP_NAME = 'Deriverse Analytics';
export const APP_DESCRIPTION = 'Trading analytics dashboard for Deriverse on Solana';

export const SOLANA_EXPLORER_BASE = 'https://explorer.solana.com';
export const SOLANA_NETWORK = 'devnet';

export function getSolanaExplorerUrl(txSignature: string): string {
    return `${SOLANA_EXPLORER_BASE}/tx/${txSignature}?cluster=${SOLANA_NETWORK}`;
}

export const TRADES_PER_PAGE = 25;

export const DATE_RANGE_PRESETS = [
    { label: '7D', days: 7 },
    { label: '30D', days: 30 },
    { label: '90D', days: 90 },
    { label: 'All', days: null },
] as const;
