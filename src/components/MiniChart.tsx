// ============================================================
// components/MiniChart.tsx — SVG Sparkline Chart
// ============================================================
// This component draws a tiny chart using SVG (Scalable Vector Graphics).
// No external chart library needed! It's perfect for dashboards.
//
// PROPS:
//   data: number[]     — Array of numbers to chart
//   color: string      — Line/bar color (hex like #ef4444)
//   height?: number    — Chart height in pixels
//   width?: number     — Chart width in pixels
//   type?: 'line'|'bar' — Type of chart
//   showArea?: boolean — For line charts, fill area under line
// ============================================================

import React from 'react';

// Define props using TypeScript interface.
interface MiniChartProps {
  data: number[];
  color: string;
  height?: number;
  width?: number;
  type?: 'line' | 'bar';
  showArea?: boolean;
}

export const MiniChart: React.FC<MiniChartProps> = ({
  data,
  color,
  height = 60,
  width = 200,
  type = 'line',
  showArea = true,
}) => {
  // If no data, render nothing.
  if (data.length === 0) return null;

  // Calculate the range of values so we can scale them to fit the chart.
  const max = Math.max(...data) * 1.1; // Add 10% headroom
  const min = Math.min(...data) * 0.9; // Add 10% bottom room
  const range = max - min || 1; // Avoid divide-by-zero

  // ============================================================
  // BAR CHART MODE
  // ============================================================
  if (type === 'bar') {
    const barWidth = (width / data.length) * 0.7; // Each bar takes 70% of slot
    const gap = (width / data.length) * 0.3;      // 30% gap between bars

    return (
      <svg width={width} height={height} className="overflow-visible">
        {data.map((value, i) => {
          // Scale value to fit height.
          const barHeight = ((value - min) / range) * (height - 4);
          const x = i * (barWidth + gap);
          const y = height - barHeight;

          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx={1.5} // Rounded corners
              fill={color}
              opacity={0.6 + (i / data.length) * 0.4} // Fade from light to dark
              className="chart-bar"
            />
          );
        })}
      </svg>
    );
  }

  // ============================================================
  // LINE CHART MODE
  // ============================================================
  // Convert each data point to x,y coordinates.
  const points = data.map((value, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * (height - 4) - 2;
    return { x, y };
  });

  // Build the SVG path for the line.
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');

  // Build the area path by closing the line down to the bottom.
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`;

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        {/* Gradient for the area under the line */}
        <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* Fill area under the line */}
      {showArea && (
        <path d={areaPath} fill={`url(#grad-${color.replace('#', '')})`} />
      )}

      {/* The actual line */}
      <path d={linePath} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

      {/* Highlight dot on the last data point */}
      <circle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r={3} fill={color} />
    </svg>
  );
};
