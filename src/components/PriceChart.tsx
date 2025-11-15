import { useEffect, useRef } from 'react';

interface PriceChartProps {
  data: [number, number][];
  currency: string;
}

export const PriceChart = ({ data, currency }: PriceChartProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = 40;

    ctx.clearRect(0, 0, width, height);

    const prices = data.map(([, price]) => price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;

    const isDarkMode = document.documentElement.classList.contains('dark');
    const textColor = isDarkMode ? '#E5E7EB' : '#374151';
    const gridColor = isDarkMode ? '#374151' : '#E5E7EB';
    const lineColor = '#3B82F6';
    const gradientStartColor = isDarkMode ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.4)';
    const gradientEndColor = isDarkMode ? 'rgba(59, 130, 246, 0)' : 'rgba(59, 130, 246, 0.05)';

    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const y = padding + (i * (height - padding * 2)) / 4;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    ctx.fillStyle = textColor;
    ctx.font = '12px system-ui';
    ctx.textAlign = 'right';

    for (let i = 0; i < 5; i++) {
      const price = maxPrice - (i * priceRange) / 4;
      const y = padding + (i * (height - padding * 2)) / 4;
      ctx.fillText(price.toFixed(2), padding - 10, y + 4);
    }

    const points: [number, number][] = [];

    for (let i = 0; i < data.length; i++) {
      const [, price] = data[i];
      const x = padding + ((width - padding * 2) / (data.length - 1)) * i;
      const y = height - padding - ((price - minPrice) / priceRange) * (height - padding * 2);
      points.push([x, y]);
    }

    if (points.length > 0) {
      const gradient = ctx.createLinearGradient(0, padding, 0, height - padding);
      gradient.addColorStop(0, gradientStartColor);
      gradient.addColorStop(1, gradientEndColor);

      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);

      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1]);
      }

      ctx.lineTo(points[points.length - 1][0], height - padding);
      ctx.lineTo(points[0][0], height - padding);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1]);
      }
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }, [data, currency]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ width: '100%', height: '100%' }}
    />
  );
};
