// ============================================================
// tabs/ReportTab.tsx — Incident Report Tab
// ============================================================
// This component displays the final incident report.
// It looks like a professional ServiceNow incident report.
//
// WHAT IT DISPLAYS:
// - Report header with ID, severity, status, MTTR
// - Affected services
// - Executive summary
// - Incident timeline
// - Root cause and impact
// - Remediation steps taken
// - Prevention steps
//
// WHAT IT IMPORTS:
// - React
// - Lucide icons
// - Investigation type from types.ts
// ============================================================

import React from 'react';
import {
  FileText,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Server,
  Shield,
  TrendingDown,
  Clipboard,
  ExternalLink,
  Download,
} from 'lucide-react';
import { Investigation } from '../types';

// ============================================================
// Severity badge styles
// ============================================================
const severityColors = {
  critical: 'bg-red-500/10 text-red-400 border-red-500/20',
  high: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  medium: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  low: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  info: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
};

// ============================================================
// Props interface
// investigation: the investigation object that contains the report
// ============================================================
interface ReportTabProps {
  investigation: Investigation | null;
}

// ============================================================
// Main ReportTab component
// ============================================================
export const ReportTab: React.FC<ReportTabProps> = ({ investigation }) => {
  // ============================================================
  // Empty state: if no investigation or no report yet
  // ============================================================
  if (!investigation?.report) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-slide-in">
        <div className="p-6 bg-bg-card border border-border-secondary rounded-2xl text-center max-w-md">
          <FileText className="w-12 h-12 text-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-text-primary mb-2">No Report Available</h3>
          <p className="text-sm text-text-muted">
            Complete an investigation workflow to generate an incident report.
            Navigate to the Investigation tab to start.
          </p>
        </div>
      </div>
    );
  }

  // Shortcut variable for the report object
  const report = investigation.report;

  return (
    // Container with slide-in animation, max-width for readability
    <div className="space-y-6 animate-slide-in max-w-5xl mx-auto">
      {/* ==================== REPORT HEADER CARD ==================== */}
      <div className="bg-bg-card border border-border-secondary rounded-xl overflow-hidden">
        {/* Top gradient banner */}
        <div className="bg-gradient-to-r from-accent-blue/20 to-accent-purple/20 border-b border-border-secondary px-6 py-4">
          <div className="flex items-start justify-between">
            {/* Title and ID */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-bg-card rounded-lg border border-border-primary">
                <Shield className="w-6 h-6 text-accent-cyan" />
              </div>
              <div>
                <p className="text-xs text-text-muted font-mono">{report.id}</p>
                <h2 className="text-xl font-bold text-text-primary">{report.title}</h2>
              </div>
            </div>
            {/* Action buttons (placeholders) */}
            <div className="flex gap-2">
              <button className="px-3 py-1.5 bg-bg-card border border-border-secondary rounded-lg text-xs text-text-muted hover:text-text-secondary flex items-center gap-1.5 transition-colors">
                <Clipboard className="w-3.5 h-3.5" />
                Copy
              </button>
              <button className="px-3 py-1.5 bg-bg-card border border-border-secondary rounded-lg text-xs text-text-muted hover:text-text-secondary flex items-center gap-1.5 transition-colors">
                <Download className="w-3.5 h-3.5" />
                Export PDF
              </button>
              <button className="px-3 py-1.5 bg-bg-card border border-border-secondary rounded-lg text-xs text-text-muted hover:text-text-secondary flex items-center gap-1.5 transition-colors">
                <ExternalLink className="w-3.5 h-3.5" />
                Share
              </button>
            </div>
          </div>
        </div>

        {/* Meta info row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-6 py-4 border-b border-border-secondary">
          <div>
            <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Severity</p>
            <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded border capitalize ${severityColors[report.severity]}`}>
              <AlertTriangle className="w-3 h-3" />
              {report.severity}
            </span>
          </div>
          <div>
            <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Status</p>
            <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 capitalize">
              <CheckCircle2 className="w-3 h-3" />
              {report.status}
            </span>
          </div>
          <div>
            <p className="text-xs text-text-muted uppercase tracking-wider mb-1">MTTR</p>
            <p className="text-sm font-semibold text-text-primary flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-accent-amber" />
              {report.mttr}
            </p>
          </div>
          <div>
            <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Generated</p>
            <p className="text-sm text-text-secondary">
              {new Date(report.generatedAt).toLocaleDateString()} {new Date(report.generatedAt).toLocaleTimeString()}
            </p>
          </div>
        </div>

        {/* Affected services */}
        <div className="px-6 py-3 border-b border-border-secondary">
          <p className="text-xs text-text-muted uppercase tracking-wider mb-2">Affected Services</p>
          <div className="flex gap-2 flex-wrap">
            {report.affectedServices.map(service => (
              <span key={service} className="flex items-center gap-1.5 px-2.5 py-1 bg-bg-primary border border-border-secondary rounded-lg text-xs text-text-secondary">
                <Server className="w-3 h-3 text-text-muted" />
                {service}
              </span>
            ))}
          </div>
        </div>

        {/* Executive summary */}
        <div className="px-6 py-4">
          <h3 className="text-sm font-semibold text-text-primary mb-2 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-accent-cyan" />
            Executive Summary
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed">{report.summary}</p>
        </div>
      </div>

      {/* ==================== TIMELINE CARD ==================== */}
      <div className="bg-bg-card border border-border-secondary rounded-xl p-6">
        <h3 className="text-base font-semibold text-text-primary mb-5 flex items-center gap-2">
          <Clock className="w-4 h-4 text-accent-amber" />
          Incident Timeline
        </h3>
        <div className="relative">
          {/* Vertical timeline line */}
          <div className="absolute left-[63px] top-2 bottom-2 w-px bg-border-secondary" />

          <div className="space-y-0">
            {report.timeline.map((event, i) => {
              const isStart = i === 0;
              const isEnd = i === report.timeline.length - 1;
              const isKeyEvent = event.event.includes('Root cause') || event.event.includes('Remediation') || event.event.includes('resolved');

              return (
                <div key={i} className="flex items-start gap-4 py-2 group">
                  {/* Time */}
                  <span className="text-xs text-text-muted font-mono w-[48px] text-right flex-shrink-0 mt-0.5">
                    {event.time}
                  </span>
                  {/* Timeline dot */}
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-0.5 border-2 z-10 ${
                    isStart ? 'bg-red-400 border-red-400' :
                    isEnd ? 'bg-emerald-400 border-emerald-400' :
                    isKeyEvent ? 'bg-accent-blue border-accent-blue' :
                    'bg-bg-card border-border-primary'
                  }`} />
                  {/* Event text */}
                  <p className={`text-sm flex-1 ${
                    isKeyEvent ? 'text-text-primary font-medium' : 'text-text-secondary'
                  }`}>
                    {event.event}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ==================== ROOT CAUSE & IMPACT ==================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-bg-card border border-border-secondary rounded-xl p-6">
          <h3 className="text-base font-semibold text-text-primary mb-3 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-red-400" />
            Root Cause
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed">{report.rootCause}</p>
        </div>

        <div className="bg-bg-card border border-border-secondary rounded-xl p-6">
          <h3 className="text-base font-semibold text-text-primary mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Impact
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed">{report.impact}</p>
        </div>
      </div>

      {/* ==================== REMEDIATION & PREVENTION ==================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-bg-card border border-border-secondary rounded-xl p-6">
          <h3 className="text-base font-semibold text-text-primary mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Remediation Steps Taken
          </h3>
          <div className="space-y-2">
            {report.remediation.map((step, i) => (
              <div key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-text-secondary">{step}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-bg-card border border-border-secondary rounded-xl p-6">
          <h3 className="text-base font-semibold text-text-primary mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-accent-blue" />
            Prevention Steps
          </h3>
          <div className="space-y-2">
            {report.preventionSteps.map((step, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-accent-blue font-mono text-xs mt-1 flex-shrink-0">{i + 1}.</span>
                <span className="text-sm text-text-secondary">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ==================== FOOTER ==================== */}
      <div className="text-center py-4">
        <p className="text-xs text-text-muted">
          Report generated by AI SRE Copilot • Investigation {investigation.id} • {new Date(report.generatedAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
};
