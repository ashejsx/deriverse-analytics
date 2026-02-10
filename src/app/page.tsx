import Link from "next/link";
import { TrendingUp, BarChart3, BookOpen, Shield, ArrowRight } from "lucide-react";

const features = [
  {
    icon: BarChart3,
    title: "Performance Analytics",
    description:
      "Track P&L, win rates, drawdowns, and Sharpe ratio with professional-grade visualizations.",
  },
  {
    icon: BookOpen,
    title: "Trade Journal",
    description:
      "Annotate every trade with notes, tags, and mood tracking. Uncover patterns in your behavior.",
  },
  {
    icon: Shield,
    title: "Risk Health Score",
    description:
      "Composite 0-100 risk metric combining win rate, drawdown, and position sizing analysis.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[var(--accent)] text-white">
            <TrendingUp size={20} />
          </div>
          <span className="font-bold text-lg text-[var(--text-primary)]">
            Deriverse Analytics
          </span>
        </div>
        <Link
          href="/dashboard"
          className="text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
        >
          Dashboard →
        </Link>
      </nav>

      {/* Hero */}
      <section className="px-6 pt-20 pb-24 max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--accent-muted)] text-[var(--accent)] text-xs font-medium mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
          Built for Deriverse on Solana
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[var(--text-primary)] leading-tight tracking-tight mb-6">
          Master your trades with{" "}
          <span className="bg-gradient-to-r from-[var(--accent)] to-[var(--chart-2)] bg-clip-text text-transparent">
            real analytics
          </span>
        </h1>

        <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto mb-10 leading-relaxed">
          Professional-grade trading journal, portfolio analysis, and performance
          tracking for on-chain traders. Connect your wallet or explore with demo data.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-sm transition-colors shadow-lg shadow-[var(--accent)]/20"
          >
            Explore Dashboard
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-muted)] font-medium text-sm transition-colors"
          >
            View Demo Data
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 pb-24 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className={`card p-6 opacity-0 animate-fade-in stagger-${i + 1}`}
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--accent-muted)] text-[var(--accent)] mb-4">
                <feature.icon size={22} />
              </div>
              <h3 className="font-semibold text-[var(--text-primary)] mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] px-6 py-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--text-muted)]">
          <span>Deriverse Analytics — Solana Trading Dashboard</span>
          <div className="flex items-center gap-6">
            <a
              href="https://deriverse.io"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-secondary)] transition-colors"
            >
              Deriverse
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-secondary)] transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
