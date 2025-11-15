import { useState, useEffect } from 'react';
import { Coin, fetchTopCoins } from '../services/coinGeckoService';
import { useApp } from '../contexts/AppContext';
import { useDebounce } from '../hooks/useDebounce';
import { usePolling } from '../hooks/usePolling';
import { SearchBar } from './SearchBar';
import { CoinCard } from './CoinCard';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';

interface DashboardProps {
  onCoinClick: (coinId: string) => void;
}

export const Dashboard = ({ onCoinClick }: DashboardProps) => {
  const { currency } = useApp();
  const [coins, setCoins] = useState<Coin[]>([]);
  const [filteredCoins, setFilteredCoins] = useState<Coin[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const loadCoins = async () => {
    try {
      setError(null);
      const data = await fetchTopCoins(currency, 100);
      setCoins(data);
      setFilteredCoins(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch coins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadCoins();
  }, [currency]);

  usePolling(() => {
    if (!loading && !error) {
      loadCoins();
    }
  }, 45000);

  useEffect(() => {
    if (debouncedSearch.trim() === '') {
      setFilteredCoins(coins);
    } else {
      const query = debouncedSearch.toLowerCase();
      const filtered = coins.filter(
        (coin) =>
          coin.name.toLowerCase().includes(query) ||
          coin.symbol.toLowerCase().includes(query)
      );
      setFilteredCoins(filtered);
    }
  }, [debouncedSearch, coins]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={loadCoins} />;
  }

  return (
    <div className="space-y-6">
      <div className="max-w-2xl mx-auto">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by name or symbol..."
        />
      </div>

      {filteredCoins.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            No cryptocurrencies found matching "{searchQuery}"
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredCoins.map((coin) => (
            <CoinCard
              key={coin.id}
              coin={coin}
              onClick={() => onCoinClick(coin.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
