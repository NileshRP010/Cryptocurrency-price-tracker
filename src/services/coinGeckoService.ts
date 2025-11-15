const BASE_URL = 'https://api.coingecko.com/api/v3';

const RATE_LIMIT_DELAY = 1500;
let lastRequestTime = 0;

const rateLimitedFetch = async (url: string): Promise<Response> => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;

  if (timeSinceLastRequest < RATE_LIMIT_DELAY) {
    await new Promise(resolve => setTimeout(resolve, RATE_LIMIT_DELAY - timeSinceLastRequest));
  }

  lastRequestTime = Date.now();

  const response = await fetch(url);

  if (response.status === 429) {
    const retryAfter = parseInt(response.headers.get('Retry-After') || '60', 10);
    throw new Error(`Rate limit exceeded. Retry after ${retryAfter} seconds.`);
  }

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }

  return response;
};

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  total_volume: number;
  circulating_supply: number;
}

export interface CoinDetail extends Coin {
  description?: string;
  ath: number;
  atl: number;
  high_24h: number;
  low_24h: number;
}

export interface MarketChartData {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

export const fetchTopCoins = async (
  currency: string = 'usd',
  perPage: number = 100
): Promise<Coin[]> => {
  try {
    const url = `${BASE_URL}/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=${perPage}&page=1&sparkline=false`;
    const response = await rateLimitedFetch(url);
    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to fetch top coins: ${error.message}`);
    }
    throw new Error('Failed to fetch top coins');
  }
};

export const searchCoins = async (query: string): Promise<{ coins: { id: string; name: string; symbol: string; thumb: string }[] }> => {
  try {
    const url = `${BASE_URL}/search?query=${encodeURIComponent(query)}`;
    const response = await rateLimitedFetch(url);
    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to search coins: ${error.message}`);
    }
    throw new Error('Failed to search coins');
  }
};

export const fetchCoinDetail = async (
  coinId: string,
  currency: string = 'usd'
): Promise<CoinDetail> => {
  try {
    const url = `${BASE_URL}/coins/markets?vs_currency=${currency}&ids=${coinId}&order=market_cap_desc&sparkline=false`;
    const response = await rateLimitedFetch(url);
    const data = await response.json();

    if (!data || data.length === 0) {
      throw new Error('Coin not found');
    }

    return data[0];
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to fetch coin detail: ${error.message}`);
    }
    throw new Error('Failed to fetch coin detail');
  }
};

export const fetchMarketChart = async (
  coinId: string,
  currency: string = 'usd',
  days: number = 1
): Promise<MarketChartData> => {
  try {
    const url = `${BASE_URL}/coins/${coinId}/market_chart?vs_currency=${currency}&days=${days}`;
    const response = await rateLimitedFetch(url);
    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to fetch market chart: ${error.message}`);
    }
    throw new Error('Failed to fetch market chart');
  }
};
