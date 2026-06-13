// ============================================================
// tabs/LogsTab.tsx — Logs Explorer Tab
// ============================================================
// This component displays fake service logs in a table.
// Users can search, filter by log level, and filter by service.
// Clicking a log row expands it to show more details.
//
// WHAT IT DISPLAYS:
// - Header with error/warning counts
// - Filter bar (search, level buttons, service dropdown)
// - Sortable table of log entries
// - Expandable detail panel for each log
//
// WHAT IT IMPORTS:
// - React hooks (useState, useMemo)
// - Lucide icons
// - Fake log data from logs.ts
// ============================================================

import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  FileText,
  AlertCircle,
  AlertTriangle,
  Info,
  Bug,
} from 'lucide-react';
import { sampleLogs } from '../data/logs';

// ============================================================
// Level configuration: colors and icons for each log level
// ============================================================
const levelConfig = {
  ERROR: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: AlertCircle },
  WARN: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: AlertTriangle },
  INFO: { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: Info },
  DEBUG: { color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20', icon: Bug },
};

// ============================================================
// Service badge colors
// ============================================================
const serviceColors: Record<string, string> = {
  'orders-api': 'text-red-300 bg-red-500/10',
  'inventory-svc': 'text-amber-300 bg-amber-500/10',
  'payment-svc': 'text-purple-300 bg-purple-500/10',
};

// ============================================================
// Main LogsTab component
// ============================================================
export const LogsTab: React.FC = () => {
  // ----- STATE -----
  // search: text typed in search box
  const [search, setSearch] = useState('');
  // levelFilter: currently selected log level ('ALL' or 'ERROR' etc.)
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  // serviceFilter: currently selected service
  const [serviceFilter, setServiceFilter] = useState<string>('ALL');
  // expandedLog: ID of the log row currently expanded, or null
  const [expandedLog, setExpandedLog] = useState<string | null>(null);

  // ============================================================
  // Derive unique service names for the dropdown
  // useMemo caches the result so it isn't recalculated every render.
  // ============================================================
  const services = useMemo(() => ['ALL', ...new Set(sampleLogs.map(l => l.service))], []);
  const levels = ['ALL', 'ERROR', 'WARN', 'INFO', 'DEBUG'];

  // ============================================================
  // Filter logs based on search, level, and service
  // useMemo makes filtering efficient.
  // ============================================================
  const filteredLogs = useMemo(() => {
    return sampleLogs.filter(log => {
      // Filter by level
      if (levelFilter !== 'ALL' && log.level !== levelFilter) return false;
      // Filter by service
      if (serviceFilter !== 'ALL' && log.service !== serviceFilter) return false;
      // Filter by search text
      if (search && !log.message.toLowerCase().includes(search.toLowerCase()) &&
          !log.service.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [search, levelFilter, serviceFilter]);

  // ============================================================
  // Count logs by level for the header badges
  // ============================================================
  const counts = useMemo(() => ({
    total: sampleLogs.length,
    errors: sampleLogs.filter(l => l.level === 'ERROR').length,
    warnings: sampleLogs.filter(l => l.level === 'WARN').length,
    info: sampleLogs.filter(l => l.level === 'INFO').length,
  }), []);

  return (
    <div className="space-y-4 animate-slide-in">
      {/* ==================== HEADER ==================== */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <FileText className="w-6 h-6 text-accent-cyan" />
            Log Explorer
          </h2>
          <p className="text-sm text-text-muted mt-1">Analyze service logs • {counts.total} entries loaded</p>
        </div>
        <div className="flex gap-2">
          {/* Error count badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 rounded-lg">
            <AlertCircle className="w-3.5 h-3.5 text-red-400" />
            <span className="text-xs text-red-400 font-medium">{counts.errors} errors</span>
          </div>
          {/* Warning count badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 rounded-lg">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs text-amber-400 font-medium">{counts.warnings} warnings</span>
          </div>
        </div>
      </div>

      {/* ==================== FILTERS BAR ==================== */}
      <div className="flex flex-wrap items-center gap-3 bg-bg-card border border-border-secondary rounded-xl p-4">
        {/* Search input */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-bg-primary border border-border-secondary rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue transition-colors"
          />
        </div>

        {/* Level filter buttons */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-text-muted" />
          <div className="flex gap-1">
            {levels.map(level => (
              <button
                key={level}
                onClick={() => setLevelFilter(level)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  levelFilter === level
                    ? 'bg-accent-blue text-white'
                    : 'bg-bg-primary text-text-muted hover:text-text-secondary'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Service dropdown */}
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="px-3 py-2 bg-bg-primary border border-border-secondary rounded-lg text-sm text-text-primary focus:outline-none focus:border-accent-blue"
        >
          {services.map(s => (
            <option key={s} value={s}>{s === 'ALL' ? 'All Services' : s}</option>
          ))}
        </select>
      </div>

      {/* ==================== LOGS TABLE ==================== */}
      <div className="bg-bg-card border border-border-secondary rounded-xl overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[100px_80px_130px_1fr_120px] gap-2 px-4 py-2.5 bg-bg-primary border-b border-border-secondary text-xs text-text-muted font-medium uppercase tracking-wider">
          <span>Time</span>
          <span>Level</span>
          <span>Service</span>
          <span>Message</span>
          <span>Trace ID</span>
        </div>

        {/* Log rows */}
        <div className="max-h-[500px] overflow-y-auto divide-y divide-border-secondary/50">
          {filteredLogs.map((log) => {
            const config = levelConfig[log.level];        // Get colors/icon for level
            const LevelIcon = config.icon;                // Icon component
            const isExpanded = expandedLog === log.id;    // Is this row expanded?

            return (
              <div key={log.id}>
                {/* Main row - clickable */}
                <div
                  className={`grid grid-cols-[100px_80px_130px_1fr_120px] gap-2 px-4 py-2.5 hover:bg-bg-hover cursor-pointer transition-colors ${
                    log.level === 'ERROR' ? 'bg-red-500/[0.03]' : ''
                  }`}
                  onClick={() => setExpandedLog(isExpanded ? null : log.id)}
                >
                  {/* Timestamp */}
                  <span className="text-xs font-mono text-text-muted">
                    {new Date(log.timestamp).toLocaleTimeString('en-US', { hour12: false })}
                  </span>
                  {/* Level with icon */}
                  <span className={`inline-flex items-center gap-1 text-xs font-medium ${config.color}`}>
                    <LevelIcon className="w-3 h-3" />
                    {log.level}
                  </span>
                  {/* Service badge */}
                  <span className={`text-xs font-medium px-2 py-0.5 rounded w-fit ${serviceColors[log.service] || 'text-slate-300 bg-slate-500/10'}`}>
                    {log.service}
                  </span>
                  {/* Message (truncated) */}
                  <span className="text-sm text-text-secondary truncate font-mono">
                    {log.message}
                  </span>
                  {/* Trace ID */}
                  <span className="text-xs text-text-muted font-mono truncate">
                    {log.traceId}
                  </span>
                </div>

                {/* Expanded detail panel */}
                {isExpanded && (
                  <div className="px-6 py-4 bg-bg-primary border-t border-border-secondary/50 animate-slide-in">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-text-muted text-xs uppercase tracking-wider mb-1">Full Message</p>
                        <p className="text-text-secondary font-mono text-xs bg-bg-tertiary p-3 rounded-lg">{log.message}</p>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <p className="text-text-muted text-xs uppercase tracking-wider mb-1">Timestamp</p>
                          <p className="text-text-secondary text-xs">{log.timestamp}</p>
                        </div>
                        <div>
                          <p className="text-text-muted text-xs uppercase tracking-wider mb-1">Trace ID</p>
                          <p className="text-accent-cyan text-xs font-mono">{log.traceId || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-text-muted text-xs uppercase tracking-wider mb-1">Service</p>
                          <p className="text-text-secondary text-xs">{log.service}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Empty state when filters match nothing */}
          {filteredLogs.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-text-muted">
              <Search className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm">No logs match your filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
