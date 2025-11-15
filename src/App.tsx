import { useState } from 'react';
import { AppProvider } from './contexts/AppContext';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { CoinDetail } from './components/CoinDetail';

function App() {
  const [selectedCoin, setSelectedCoin] = useState<string | null>(null);

  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {selectedCoin ? (
            <CoinDetail coinId={selectedCoin} onBack={() => setSelectedCoin(null)} />
          ) : (
            <Dashboard onCoinClick={setSelectedCoin} />
          )}
        </main>
      </div>
    </AppProvider>
  );
}

export default App;
