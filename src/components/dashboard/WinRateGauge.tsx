'use client';

interface WinRateGaugeProps {
    winRate: number;
    winningTrades: number;
    losingTrades: number;
}

export function WinRateGauge({ winRate, winningTrades, losingTrades }: WinRateGaugeProps) {
    const pct = winRate * 100;
    const circumference = 2 * Math.PI * 45;
    const filled = (pct / 100) * circumference;

    return (
        <div className="flex flex-col items-center gap-3">
            <div className="relative w-32 h-32">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke="var(--bg-tertiary)"
                        strokeWidth="8"
                    />
                    <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke={pct >= 50 ? 'var(--profit)' : 'var(--loss)'}
                        strokeWidth="8"
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference - filled}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold font-mono-nums text-[var(--text-primary)]">
                        {pct.toFixed(1)}%
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">
                        Win Rate
                    </span>
                </div>
            </div>
            <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--profit)]" />
                    <span className="text-[var(--text-secondary)]">{winningTrades} wins</span>
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--loss)]" />
                    <span className="text-[var(--text-secondary)]">{losingTrades} losses</span>
                </span>
            </div>
        </div>
    );
}
