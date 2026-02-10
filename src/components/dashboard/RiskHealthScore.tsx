'use client';

import { getRiskLabel, getRiskColor } from '@/lib/analytics/risk';

interface RiskHealthScoreProps {
    score: number;
}

export function RiskHealthScore({ score }: RiskHealthScoreProps) {
    const label = getRiskLabel(score);
    const color = getRiskColor(score);

    // Semicircular gauge: 180° arc
    const radius = 48;
    const cx = 60;
    const cy = 55;
    const startAngle = Math.PI;
    const endAngle = 0;
    const scoreAngle = startAngle - (score / 100) * Math.PI;

    // Arc path (background)
    const bgArcStart = {
        x: cx + radius * Math.cos(startAngle),
        y: cy - radius * Math.sin(startAngle),
    };
    const bgArcEnd = {
        x: cx + radius * Math.cos(endAngle),
        y: cy - radius * Math.sin(endAngle),
    };
    const bgPath = `M ${bgArcStart.x} ${bgArcStart.y} A ${radius} ${radius} 0 0 1 ${bgArcEnd.x} ${bgArcEnd.y}`;

    // Filled arc
    const fillArcEnd = {
        x: cx + radius * Math.cos(scoreAngle),
        y: cy - radius * Math.sin(scoreAngle),
    };
    const largeArc = score > 50 ? 1 : 0;
    const fillPath = `M ${bgArcStart.x} ${bgArcStart.y} A ${radius} ${radius} 0 ${largeArc} 1 ${fillArcEnd.x} ${fillArcEnd.y}`;

    // Needle
    const needleLength = radius - 8;
    const needleEnd = {
        x: cx + needleLength * Math.cos(scoreAngle),
        y: cy - needleLength * Math.sin(scoreAngle),
    };

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative w-32 h-20">
                <svg viewBox="0 0 120 65" className="w-full h-full">
                    {/* Background arc */}
                    <path d={bgPath} fill="none" stroke="var(--bg-tertiary)" strokeWidth="10" strokeLinecap="round" />
                    {/* Filled arc */}
                    <path d={fillPath} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
                        className="transition-all duration-1000 ease-out" />
                    {/* Needle */}
                    <line x1={cx} y1={cy} x2={needleEnd.x} y2={needleEnd.y}
                        stroke="var(--text-primary)" strokeWidth="2" strokeLinecap="round"
                        className="transition-all duration-700 ease-out" />
                    <circle cx={cx} cy={cy} r="3" fill="var(--text-primary)" />
                </svg>
            </div>
            <div className="text-center -mt-1">
                <p className="text-2xl font-bold font-mono-nums text-[var(--text-primary)]">{score}</p>
                <p className="text-xs font-medium" style={{ color }}>{label}</p>
            </div>
        </div>
    );
}
