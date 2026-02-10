import type { ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    className?: string;
    hover?: boolean;
}

export function Card({ children, className = '', hover = true }: CardProps) {
    return (
        <div
            className={`bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl transition-all duration-150 ${hover ? 'hover:border-[var(--accent)] hover:shadow-[0_0_0_1px_var(--accent-muted)]' : ''
                } ${className}`}
        >
            {children}
        </div>
    );
}

interface CardHeaderProps {
    title: string;
    subtitle?: string;
    action?: ReactNode;
}

export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
    return (
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
                {subtitle && (
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>
                )}
            </div>
            {action}
        </div>
    );
}
