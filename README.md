# Deriverse Analytics Dashboard

![Deriverse Analytics](public/opengraph-image.png)

> **Trading analytics dashboard for Deriverse on Solana.** Track your performance, analyze your edge, and upgrade your trading psychology.

Built for the [Superteam Deriverse Bounty](https://earn.superteam.fun/).

## ⚡ Features

- **Real-Time Analytics**: Live P&L, Win Rate, Profit Factor, Sharpe Ratio, and Risk Health Score.
- **Deep Performance Insights**:
  - **Heatmaps**: Visualize your most profitable trading hours and days.
  - **Session Analysis**: Compare performance across Asia, London, and NY sessions.
  - **Fee Breakdown**: Track how much you're spending on funding, maker, and taker fees.
- **Trade Journal**:
  - Annotate trades with **Mood** (FOV, Revenge, Flow) and **Tags** (Breakout, Reversal).
  - Rate your execution quality (1-5 stars) to separate outcome from process.
- **Visualizations**:
  - Interactive P&L equity curve.
  - Drawdown analysis charts.
  - Win rate and risk gauges.
- **Data Export**: Download your trading history as CSV or JSON, and export dashboard snapshots as PDF.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State**: Zustand (with localStorage persistence)
- **Charts**: Recharts
- **Tables**: TanStack Table
- **Icons**: Lucide React
- **PDF Export**: html2canvas + jsPDF

## 🔒 Security & Privacy

- **Client-Side Only**: No backend server, no database. Your data never leaves your browser (except for RPC calls to public Solana nodes).
- **No Private Keys**: The app only reads public on-chain data. It *never* asks for your private keys or seed phrases.
- **Sanitized Exports**: CSV exports are protected against formula injection attacks.
- **Hardened Config**: 
  - Strict Content Security Policy (CSP) headers.
  - RPC response validation to prevent data corruption.
  - LocalStorage runtime shape checking.

## 🚀 Getting Started

1. **Clone the repo**
   ```bash
   git clone https://github.com/yourusername/deriverse-analytics.git
   cd deriverse-analytics
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to [http://localhost:3000](http://localhost:3000).

## 🧪 Data Adapters

The dashboard features a **Pluggable Data Adapter** architecture (`src/data/adapter.ts`).

- **Mock Adapter** (Default): Generates 247 deterministic trades with realistic price action, fees, and funding rates. Perfect for testing and demos.
- **Solana Adapter**: Ready for mainnet integration. Connects to Solana RPC to fetch on-chain Deriverse program accounts.

To switch adapters, go to **Settings** > **Data Source**.

## 📂 Project Structure

```
src/
├── app/               # Next.js App Router pages
├── components/
│   ├── charts/        # Recharts visualizations (Heatmap, PnlChart, etc.)
│   ├── dashboard/     # Dashboard widgets (StatsGrid, TradeTable)
│   ├── layout/        # Sidebar, Header, MobileNav
│   └── shared/        # UI primitives (Card, ThemeToggle)
├── data/              # Data adapters and mock generator
├── hooks/             # Data hooks (useTradeData, usePortfolioMetrics)
├── lib/
│   ├── analytics/     # Core calculation engine (PnL, risk, metrics)
│   └── utils/         # Formatters and constants
└── store/             # Zustand state stores
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License. See [LICENSE](./LICENSE) for details.
