import { useCryptoPrices } from './hooks/useCryptoPrices';
import { CryptoCard } from './components/CryptoCard';
import { Activity } from 'lucide-react';

import { CRYPTO_SYMBOLS } from '../../shared/constants';

function App() {
  const { status, prices, history, refreshSymbol } = useCryptoPrices();

  const symbols = CRYPTO_SYMBOLS;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8">
      <header className="mb-8 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <Activity className="h-8 w-8 text-emerald-400" />
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 text-transparent bg-clip-text">
            CryptoLive Able Test -  Gustavo
          </h1>
        </div>
      </header>

      <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
        {symbols.map((symbol) => (
          <CryptoCard
            key={symbol}
            symbol={symbol}
            data={prices[symbol]}
            history={history[symbol]}
            status={status}
            onRefresh={() => refreshSymbol(symbol)}
          />
        ))}
      </main>

      <footer className="mt-12 text-center text-slate-600 text-sm">
        <p>Real-time data via Finnhub • Powered by NestJS & React</p>
      </footer>
    </div>
  )
}

export default App
