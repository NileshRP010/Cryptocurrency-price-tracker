import { TrendingUp, TrendingDown } from 'lucide-react';
import { Coin } from '../services/coinGeckoService';
import { formatCurrency, formatLargeNumber, formatPercentage } from '../utils/formatters';
import { useApp } from '../contexts/AppContext';

interface CoinCardProps {
  coin: Coin;
  onClick: () => void;
}

export const CoinCard = ({ coin, onClick }: CoinCardProps) => {
  const { currency } = useApp();
  const isPositive = coin.price_change_percentage_24h > 0;

  return (
    <div
      onClick={onClick}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer p-4 sm:p-6 border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <img
            src={coin.image}
            alt={coin.name}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full"
          />
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-base sm:text-lg">
              {coin.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 uppercase">
              {coin.symbol}
            </p>
          </div>
        </div>
        <span className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-md text-xs font-medium">
          #{coin.market_cap_rank}
        </span>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(coin.current_price, currency)}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {isPositive ? (
            <TrendingUp className="w-5 h-5 text-green-500" />
          ) : (
            <TrendingDown className="w-5 h-5 text-red-500" />
          )}
          <span
            className={`text-lg font-semibold ${
              isPositive ? 'text-green-500' : 'text-red-500'
            }`}
          >
            {formatPercentage(coin.price_change_percentage_24h)}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">24h</span>
        </div>

        <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Market Cap</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {formatLargeNumber(coin.market_cap)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500 dark:text-gray-400">Volume (24h)</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {formatLargeNumber(coin.total_volume)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
