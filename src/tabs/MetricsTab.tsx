// ============================================================
// tabs/MetricsTab.tsx — Service Metrics Tab
// ============================================================
// This component shows performance metrics for each service.
// It includes circular gauges, sparkline charts, and a comparison table.
//
// WHAT IT DISPLAYS:
// - Service selector buttons
// - CPU and memory circular gauges
// - Stat cards with sparkline charts (error rate, latency, RPS, etc.)
// - All services comparison table
//
// WHAT IT IMPORTS:
// - React hooks (useState)
// - Lucide icons
// - MiniChart component
// - Fake metrics data
// ============================================================

import React, { useState } from 'react';
import {
  BarChart3,
  Cpu,
  HardDrive,
  Wifi,
  Activity,
  Clock,
  AlertTriangle,
  Gauge,
} from 'lucide-react';
import { MiniChart } from '../components/MiniChart';
import { serviceMetrics, cpuTimeSeries, latencyTimeSeries, errorRateTimeSeries } from '../data/metrics';

// ============================================================
// Health badge styles for service selector buttons
// ============================================================
const healthBadge = {
  healthy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  degraded: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  critical: 'bg-red-500/10 text-red-400 border-red-500/20',
};

// ============================================================
// CircularGauge — SVG circular progress indicator
//
// PROPS:
//   value: current value
//   max: maximum value
//   label: text below gauge
//   color: stroke color
//   size?: diameter in pixels
// ============================================================
const CircularGauge: React.FC<{
  value: number;
  max: number;
  label: string;
  color: string;
  size?: number;
}> = ({ value, max, label, color, size = 100 }) => {
  // Calculate SVG dimensions.
  const percentage = Math.min((value / max) * 100, 100);
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} className="-rotate-90">
        {/* Background circle (gray track) */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="#1e293b" strokeWidth={strokeWidth}
        />
        {/* Colored progress circle */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
      </svg>
      {/* Value label centered in gauge */}
      <div className="absolute flex flex-col items-center justify-center" style={{ width: size, height: size }}>
        <span className="text-xl font-bold text-text-primary">{value}%</span>
      </div>
      {/* Label below gauge */}
      <p className="text-xs text-text-muted mt-1">{label}</p>
    </div>
  );
};

// ============================================================
// Main MetricsTab component
// ============================================================
export const MetricsTab: React.FC = () => {
  // Currently selected service for detailed view.
  const [selectedService, setSelectedService] = useState<string>('orders-api');

  // Find the metrics object for the selected service.
  const selected = serviceMetrics.find(s => s.service === selectedService)!;

  // Helper to pick a color based on thresholds.
  // Example: value 92, thresholds [60, 80] → red (above 80)
  const getColor = (value: number, thresholds: [number, number]) => {
    if (value >= thresholds[1]) return '#ef4444';   // Critical (red)
    if (value >= thresholds[0]) return '#f59e0b';   // Warning (amber)
    return '#10b981';                                // OK (green)
  };

  return (
    <div className="space-y-6 animate-slide-in">
      {/* ==================== HEADER ==================== */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-accent-cyan" />
            Service Metrics
          </h2>
          <p className="text-sm text-text-muted mt-1">Real-time resource utilization and performance metrics</p>
        </div>
      </div>

      {/* ==================== SERVICE SELECTOR ==================== */}
      <div className="flex gap-2 flex-wrap">
        {serviceMetrics.map(service => (
          <button
            key={service.service}
            onClick={() => setSelectedService(service.service)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedService === service.service
                ? 'bg-accent-blue text-white shadow-lg shadow-accent-blue/20'
                : `bg-bg-card border ${healthBadge[service.health].includes('red') ? 'border-red-500/30' : 'border-border-secondary'} text-text-secondary hover:bg-bg-hover`
            }`}
          >
            {/* Health dot */}
            <span className={`inline-block w-2 h-2 rounded-full mr-2 ${
              service.health === 'critical' ? 'bg-red-400 animate-pulse' :
              service.health === 'degraded' ? 'bg-amber-400' : 'bg-emerald-400'
            }`} />
            {service.service}
          </button>
        ))}
      </div>

      {/* ==================== MAIN METRICS PANEL ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Gauges panel */}
        <div className="bg-bg-card border border-border-secondary rounded-xl p-5">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-5">
            <Gauge className="w-4 h-4 text-accent-cyan" />
            Resource Utilization
          </h3>
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <CircularGauge
                value={selected.cpu}
                max={100}
                label="CPU Usage"
                color={getColor(selected.cpu, [60, 80])}
                size={120}
              />
            </div>
            <div className="relative">
              <CircularGauge
                value={selected.memory}
                max={100}
                label="Memory Usage"
                color={getColor(selected.memory, [60, 75])}
                size={120}
              />
            </div>
          </div>
        </div>

        {/* Stat cards grid */}
        <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: <AlertTriangle className="w-4 h-4" />,
              label: 'Error Rate',
              value: `${selected.error_rate}%`,
              threshold: '5%',
              status: selected.error_rate > 5 ? 'critical' : selected.error_rate > 2 ? 'warning' : 'ok',
              sparkData: errorRateTimeSeries.map(d => (d as unknown as Record<string, number>)[selectedService.replace('-', '')] || d.orders),
              color: '#ef4444',
            },
            {
              icon: <Clock className="w-4 h-4" />,
              label: 'P99 Latency',
              value: `${selected.latency_p99 >= 1000 ? (selected.latency_p99 / 1000).toFixed(1) + 's' : selected.latency_p99 + 'ms'}`,
              threshold: '500ms',
              status: selected.latency_p99 > 2000 ? 'critical' : selected.latency_p99 > 500 ? 'warning' : 'ok',
              sparkData: latencyTimeSeries.map(d => (d as unknown as Record<string, number>)[selectedService.replace('-', '')] || d.orders),
              color: '#f59e0b',
            },
            {
              icon: <Activity className="w-4 h-4" />,
              label: 'Requests/sec',
              value: selected.requests_per_second.toString(),
              threshold: 'N/A',
              status: 'ok' as const,
              sparkData: Array.from({ length: 30 }, () => selected.requests_per_second * (0.8 + Math.random() * 0.4)),
              color: '#3b82f6',
            },
            {
              icon: <Wifi className="w-4 h-4" />,
              label: 'Active Connections',
              value: `${selected.active_connections}`,
              threshold: '45',
              status: selected.active_connections >= 45 ? 'critical' : selected.active_connections >= 35 ? 'warning' : 'ok',
              sparkData: Array.from({ length: 30 }, (_, i) => Math.min(50, selected.active_connections * (0.6 + i * 0.015 + Math.random() * 0.1))),
              color: '#8b5cf6',
            },
            {
              icon: <Cpu className="w-4 h-4" />,
              label: 'CPU Usage',
              value: `${selected.cpu}%`,
              threshold: '80%',
              status: selected.cpu > 80 ? 'critical' : selected.cpu > 60 ? 'warning' : 'ok',
              sparkData: cpuTimeSeries.map(d => (d as unknown as Record<string, number>)[selectedService.replace('-', '')] || d.orders),
              color: '#06b6d4',
            },
            {
              icon: <HardDrive className="w-4 h-4" />,
              label: 'Memory',
              value: `${selected.memory}%`,
              threshold: '75%',
              status: selected.memory > 75 ? 'critical' : selected.memory > 60 ? 'warning' : 'ok',
              sparkData: Array.from({ length: 30 }, () => selected.memory * (0.9 + Math.random() * 0.15)),
              color: '#10b981',
            },
          ].map((metric) => (
            <div key={metric.label} className="bg-bg-card border border-border-secondary rounded-xl p-4 hover:border-border-primary transition-colors">
              <div className="flex items-center justify-between mb-1">
                <span className={`flex items-center gap-1.5 text-xs font-medium ${
                  metric.status === 'critical' ? 'text-red-400' : metric.status === 'warning' ? 'text-amber-400' : 'text-text-muted'
                }`}>
                  {metric.icon}
                  {metric.label}
                </span>
                {/* Show ALERT badge if critical */}
                {metric.status === 'critical' && (
                  <span className="px-1.5 py-0.5 bg-red-500/10 text-red-400 text-[10px] font-medium rounded">
                    ALERT
                  </span>
                )}
              </div>
              <p className="text-2xl font-bold text-text-primary mb-1">{metric.value}</p>
              <p className="text-xs text-text-muted mb-3">Threshold: {metric.threshold}</p>
              <MiniChart
                data={metric.sparkData}
                color={metric.color}
                height={45}
                width={200}
                type="line"
              />
            </div>
          ))}
        </div>
      </div>

      {/* ==================== ALL SERVICES TABLE ==================== */}
      <div className="bg-bg-card border border-border-secondary rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-border-secondary">
          <h3 className="text-sm font-semibold text-text-primary">All Services Overview</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-bg-primary text-xs text-text-muted uppercase tracking-wider">
                <th className="text-left px-5 py-3">Service</th>
                <th className="text-left px-5 py-3">Health</th>
                <th className="text-left px-5 py-3">CPU</th>
                <th className="text-left px-5 py-3">Memory</th>
                <th className="text-left px-5 py-3">Error Rate</th>
                <th className="text-left px-5 py-3">P99 Latency</th>
                <th className="text-left px-5 py-3">RPS</th>
                <th className="text-left px-5 py-3">Connections</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-secondary/50">
              {serviceMetrics.map(service => (
                <tr
                  key={service.service}
                  className={`hover:bg-bg-hover transition-colors cursor-pointer ${
                    service.health === 'critical' ? 'bg-red-500/[0.03]' : ''
                  }`}
                  onClick={() => setSelectedService(service.service)}
                >
                  <td className="px-5 py-3 text-sm font-medium text-text-primary">{service.service}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border capitalize ${healthBadge[service.health]}`}>
                      {service.health}
                    </span>
                  </td>
                  <td className={`px-5 py-3 text-sm font-mono ${service.cpu > 80 ? 'text-red-400' : service.cpu > 60 ? 'text-amber-400' : 'text-text-secondary'}`}>
                    {service.cpu}%
                  </td>
                  <td className={`px-5 py-3 text-sm font-mono ${service.memory > 75 ? 'text-red-400' : service.memory > 60 ? 'text-amber-400' : 'text-text-secondary'}`}>
                    {service.memory}%
                  </td>
                  <td className={`px-5 py-3 text-sm font-mono ${service.error_rate > 5 ? 'text-red-400 font-semibold' : 'text-text-secondary'}`}>
                    {service.error_rate}%
                  </td>
                  <td className={`px-5 py-3 text-sm font-mono ${service.latency_p99 > 2000 ? 'text-red-400' : service.latency_p99 > 500 ? 'text-amber-400' : 'text-text-secondary'}`}>
                    {service.latency_p99}ms
                  </td>
                  <td className="px-5 py-3 text-sm font-mono text-text-secondary">{service.requests_per_second}</td>
                  <td className="px-5 py-3 text-sm font-mono text-text-secondary">{service.active_connections}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
