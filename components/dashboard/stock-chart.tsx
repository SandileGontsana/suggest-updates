'use client'

export function StockChart() {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-lg">
      <div className="px-5 py-3 border-b border-border">
        <span className="text-xs text-muted-foreground font-bold tracking-widest uppercase">Technical Sentiment</span>
      </div>
      <div style={{ height: '350px', width: '100%' }}>
        <iframe
          title="Zensar Buy/Sell Gauge"
          src="https://s.tradingview.com/embed-widget/technical-analysis/?locale=en&symbol=NSE%3AZENSARTECH&interval=1D&width=100%25&height=100%25&colorTheme=dark&isTransparent=false&showIntervalTabs=true&displayMode=single"
          width="100%"
          height="100%"
          style={{ border: 'none' }}
        />
      </div>
    </div>
  )
}
