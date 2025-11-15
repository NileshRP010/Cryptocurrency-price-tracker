import { useState, useEffect } from 'react';
import { ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';
import {
  fetchCoinDetail,
  fetchMarketChart,
  CoinDetail as CoinDetailType,
  MarketChartData,
} from '../services/coinGeckoService';
import { useApp } from '../contexts/AppContext';
import { formatCurrency, formatLargeNumber, formatPercentage } from '../utils/formatters';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';
import { PriceChart } from './PriceChart';
import { usePolling } from '../hooks/usePolling';

interface CoinDetailProps {
  coinId: string;
  onBack: () => void;
}

type TimeRange = '1' | '7' | '30';

export const CoinDetail = ({ coinId, onBack }: CoinDetailProps) => {
  const { currency } = useApp();
  const [coin, setCoin] = useState<CoinDetailType | null>(null);
  const [chartData, setChartData] = useState<MarketChartData | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>('1');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setError(null);
      const [coinData, chartData] = await Promise.all([
        fetchCoinDetail(coinId, currency),
        fetchMarketChart(coinId, currency, parseInt(timeRange)),
      ]);
      setCoin(coinData);
      setChartData(chartData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch coin details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadData();
  }, [coinId, currency, timeRange]);

  usePolling(() => {
    if (!loading && !error) {
      loadData();
    }
  }, 60000);

  if (loading) {
    return (
      <div>
        <button
          onClick={onBack}
          className="mb-6 flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !coin) {
    return (
      <div>
        <button
          onClick={onBack}
          className="mb-6 flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>
        <ErrorMessage message={error || 'Coin not found'} onRetry={loadData} />
      </div>
    );
  }

  const isPositive = coin.price_change_percentage_24h > 0;

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Dashboard</span>
      </button>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <img src={coin.image} alt={coin.name} className="w-16 h-16 rounded-full" />
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                {coin.name}
              </h2>
              <p className="text-lg text-gray-500 dark:text-gray-400 uppercase">
                {coin.symbol}
              </p>
            </div>
          </div>
          <span className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg text-lg font-medium">
            Rank #{coin.market_cap_rank}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Current Price</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(coin.current_price, currency)}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">24h Change</p>
            <div className="flex items-center space-x-2">
              {isPositive ? (
                <TrendingUp className="w-5 h-5 text-green-500" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-500" />
              )}
              <p
                className={`text-2xl font-bold ${
                  isPositive ? 'text-green-500' : 'text-red-500'
                }`}
              >
                {formatPercentage(coin.price_change_percentage_24h)}
              </p>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Market Cap</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatLargeNumber(coin.market_cap)}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">24h Volume</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatLargeNumber(coin.total_volume)}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Price Chart
            </h3>
            <div className="flex space-x-2">
              {(['1', '7', '30'] as TimeRange[]).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    timeRange === range
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {range === '1' ? '24h' : `${range}d`}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4" style={{ height: '400px' }}>
            {chartData && <PriceChart data={chartData.prices} currency={currency} />}
          </div>
        </div>
      </div>
    </div>
  );
};
