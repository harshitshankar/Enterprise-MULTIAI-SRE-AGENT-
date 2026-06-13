// ============================================================
// tabs/DashboardTab.tsx — Dashboard Tab Component
// ============================================================
// This component renders the main "Operations Dashboard" tab.
// It shows service health, statistics, error rate trends, and alerts.
//
// WHAT IT DISPLAYS:
// - Header with current time and active incident badge
// - 4 stat cards (active incidents, MTTR, resolved, services monitored)
// - Service health list
// - Error rate chart (SVG)
// - Recent alerts feed
//
// WHAT IT IMPORTS:
// - React hooks (useState, useEffect)
// - Lucide icons
// - Fake data from metrics.ts
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Server,
  ShieldAlert,
  TrendingUp,
  Zap,
  XCircle,
} from 'lucide-react';
import { serviceMetrics, errorRateTimeSeries } from '../data/metrics';
import { recentAlerts } from '../data/alerts';

// ============================================================
// StatCard — Reusable card for dashboard statistics
//
// PROPS:
//   icon: ReactNode — Icon to show
//   label: string — Title below the number
//   value: string|number — Big number to display
//   subtitle: string — Small text below label
//   color: string — Background color class for icon
//   trend?: string — Optional trend text like "+5%"
// ============================================================
const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subtitle: string;
  color: string;
  trend?: string;
}> = ({ icon, label, value, subtitle, color, trend }) => (
  // Card container with border and background
  <div className="bg-bg-card border border-border-secondary rounded-xl p-5 hover:border-border-primary transition-colors">
    <div className="flex items-start justify-between">
      {/* Icon bubble */}
      <div className={`p-2.5 rounded-lg ${color}`}>
        {icon}
      </div>
      {/* Trend badge */}
      {trend && (
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
          trend.startsWith('+') ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'
        }`}>
          {trend}
        </span>
      )}
    </div>
    {/* Big number */}
    <p className="text-2xl font-bold text-text-primary mt-3">{value}</p>
    {/* Label */}
    <p className="text-sm font-medium text-text-secondary mt-0.5">{label}</p>
    {/* Subtitle */}
    <p className="text-xs text-text-muted mt-1">{subtitle}</p>
  </div>
);

// ============================================================
// Health badge color mappings
// ============================================================
// These objects hold Tailwind classes for each health state.
const healthColors = {
  healthy: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  degraded: { bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-400' },
  critical: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-400' },
};



// ============================================================
// Alert severity border/background styles
// ============================================================
const alertSeverityStyles = {
  critical: 'border-l-red-500 bg-red-500/5',
  high: 'border-l-amber-500 bg-amber-500/5',
  medium: 'border-l-blue-500 bg-blue-500/5',
  low: 'border-l-slate-500 bg-slate-500/5',
  info: 'border-l-cyan-500 bg-cyan-500/5',
};

// ============================================================
// Main DashboardTab component
// ============================================================
export const DashboardTab: React.FC = () => {
  // State to hold the current time, updated every second.
  const [time, setTime] = useState(new Date());

  // useEffect runs side effects. Here we start a timer.
  useEffect(() => {
    // Update time every 1000ms (1 second).
    const interval = setInterval(() => setTime(new Date()), 1000);

    // Cleanup function: stop the timer when component unmounts.
    return () => clearInterval(interval);
  }, []);

  // Count services by health for display.
  const criticalCount = serviceMetrics.filter(s => s.health === 'critical').length;
  const degradedCount = serviceMetrics.filter(s => s.health === 'degraded').length;

  return (
    // Container with spacing between sections and slide-in animation
    <div className="space-y-6 animate-slide-in">
      {/* ==================== HEADER ==================== */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">Operations Dashboard</h2>
          <p className="text-sm text-text-muted mt-1">Real-time infrastructure health monitoring</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Active incident badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            <span className="text-sm text-red-400 font-medium">Active Incident</span>
          </div>
          {/* Current clock */}
          <div className="text-sm text-text-muted font-mono">
            {time.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* ==================== STATS GRID ==================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<ShieldAlert className="w-5 h-5 text-red-400" />}
          label="Active Incidents"
          value={1}
          subtitle="1 P1 in progress"
          color="bg-red-500/10"
          trend="+1 last hour"
        />
        <StatCard
          icon={<Clock className="w-5 h-5 text-amber-400" />}
          label="MTTR (avg)"
          value="14m"
          subtitle="Last 30 days"
          color="bg-amber-500/10"
          trend="-23%"
        />
        <StatCard
          icon={<CheckCircle className="w-5 h-5 text-emerald-400" />}
          label="Resolved Today"
          value={3}
          subtitle="4 total incidents"
          color="bg-emerald-500/10"
        />
        <StatCard
          icon={<Server className="w-5 h-5 text-blue-400" />}
          label="Services Monitored"
          value={serviceMetrics.length}
          subtitle={`${criticalCount} critical, ${degradedCount} degraded`}
          color="bg-blue-500/10"
        />
      </div>

      {/* ==================== SERVICE HEALTH + ERROR RATE CHART ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Service Health Map */}
        <div className="lg:col-span-1 bg-bg-card border border-border-secondary rounded-xl p-5">
          <h3 className="text-base font-semibold text-text-primary flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-accent-cyan" />
            Service Health
          </h3>
          <div className="space-y-2.5">
            {serviceMetrics.map(service => {
              const colors = healthColors[service.health];
              return (
                <div key={service.service} className={`flex items-center justify-between p-3 rounded-lg ${colors.bg} border border-transparent hover:border-border-primary transition-colors`}>
                  <div className="flex items-center gap-3">
                    {/* Status dot */}
                    <span className={`w-2.5 h-2.5 rounded-full ${colors.dot} ${service.health === 'critical' ? 'animate-pulse' : ''}`} />
                    <span className="text-sm font-medium text-text-primary">{service.service}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-text-muted">CPU {service.cpu}%</span>
                    <span className={`text-xs font-medium capitalize ${colors.text}`}>{service.health}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Error Rate Trend Chart */}
        <div className="lg:col-span-2 bg-bg-card border border-border-secondary rounded-xl p-5">
          <h3 className="text-base font-semibold text-text-primary flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-accent-red" />
            Error Rate Trend (Last 30 min)
          </h3>
          <p className="text-xs text-text-muted mb-4">Percentage of failed requests per service</p>

          {/* Chart legend */}
          <div className="flex gap-4 mb-3">
            {[
              { label: 'orders-api', color: '#ef4444' },
              { label: 'inventory-svc', color: '#f59e0b' },
              { label: 'payment-svc', color: '#8b5cf6' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                <span className="text-xs text-text-muted">{item.label}</span>
              </div>
            ))}
          </div>

          {/* SVG Chart */}
          <div className="w-full overflow-hidden">
            <svg viewBox="0 0 700 180" className="w-full" preserveAspectRatio="xMidYMid meet">
              {/* Horizontal grid lines */}
              {[0, 45, 90, 135, 180].map(y => (
                <line key={y} x1={0} y1={y} x2={700} y2={y} stroke="#1e3a5f" strokeWidth={0.5} strokeDasharray="4,4" />
              ))}

              {/* Y-axis labels */}
              {[0, 5, 10, 15, 20].reverse().map((val, i) => (
                <text key={val} x={-5} y={i * 45 + 4} fill="#64748b" fontSize={10} textAnchor="end">{val}%</text>
              ))}

              {/* Data lines for each service */}
              {[
                { data: errorRateTimeSeries.map(d => d.orders), color: '#ef4444' },
                { data: errorRateTimeSeries.map(d => d.inventory), color: '#f59e0b' },
                { data: errorRateTimeSeries.map(d => d.payment), color: '#8b5cf6' },
              ].map(({ data, color }) => {
                const maxVal = 22;
                const path = data.map((v, i) => {
                  const x = (i / (data.length - 1)) * 700;
                  const y = 180 - (v / maxVal) * 180;
                  return `${i === 0 ? 'M' : 'L'}${x},${y}`;
                }).join(' ');

                return (
                  <path key={color} d={path} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
                );
              })}

              {/* Incident start marker line */}
              <line x1={350} y1={0} x2={350} y2={180} stroke="#ef4444" strokeWidth={1} strokeDasharray="4,4" opacity={0.5} />
              <text x={355} y={12} fill="#ef4444" fontSize={9} opacity={0.7}>Incident Start</text>
            </svg>
          </div>

          {/* X-axis labels */}
          <div className="flex justify-between mt-1 px-1">
            {errorRateTimeSeries.filter((_, i) => i % 5 === 0).map(d => (
              <span key={d.minute} className="text-[10px] text-text-muted">{d.label}</span>
            ))}
          </div>
        </div>
      </div>

      {/* ==================== RECENT ALERTS ==================== */}
      <div className="bg-bg-card border border-border-secondary rounded-xl p-5">
        <h3 className="text-base font-semibold text-text-primary flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-accent-amber" />
          Recent Alerts
          <span className="text-xs bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full ml-2">
            {recentAlerts.filter(a => a.severity === 'critical').length} critical
          </span>
        </h3>
        <div className="space-y-1.5 max-h-[280px] overflow-y-auto">
          {recentAlerts.map((alert, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 p-3 rounded-lg border-l-2 ${alertSeverityStyles[alert.severity]}`}
            >
              {/* Severity icon */}
              {alert.severity === 'critical' ? (
                <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
              ) : alert.severity === 'high' ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
              ) : (
                <CheckCircle className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
              )}
              {/* Alert message */}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-text-secondary leading-tight">{alert.message}</p>
              </div>
              {/* Timestamp */}
              <span className="text-xs text-text-muted font-mono flex-shrink-0">{alert.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
