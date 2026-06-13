// ============================================================
// App.tsx — Main Application Component
// ============================================================
// This is the "boss component" of the app.
// It controls:
//   - The top navigation header
//   - Which tab is currently shown
//   - The overall layout (header + main content + footer)
//   - Tracking the active investigation/report
//
// Think of App as the "frame" of the website. Inside the frame,
// we swap different "pages" (Dashboard, Logs, Metrics, etc.).
// ============================================================

import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Search,
  ClipboardList,
  Bot,
  Shield,
  Activity,
  Bell,
} from 'lucide-react';
import { TabId, Investigation } from './types';
import { DashboardTab } from './tabs/DashboardTab';
import { LogsTab } from './tabs/LogsTab';
import { MetricsTab } from './tabs/MetricsTab';
import { InvestigationTab } from './tabs/InvestigationTab';
import { ReportTab } from './tabs/ReportTab';
import { activeIncident } from './data/alerts';

// ============================================================
// Tab definitions
// ============================================================
// This array lists all tabs. Each tab has:
//   id: internal name (used to know which tab is active)
//   label: text shown on the tab button
//   icon: small icon from lucide-react
const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'logs', label: 'Logs', icon: <FileText className="w-4 h-4" /> },
  { id: 'metrics', label: 'Metrics', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'investigation', label: 'Investigation', icon: <Search className="w-4 h-4" /> },
  { id: 'report', label: 'Incident Report', icon: <ClipboardList className="w-4 h-4" /> },
];

// ============================================================
// Main App component
// ============================================================
const App: React.FC = () => {
  // ----- STATE -----
  // activeTab: which tab is currently visible
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');

  // investigation: the completed investigation object (used by Report tab)
  const [investigation, setInvestigation] = useState<Investigation | null>(null);

  // hasNewReport: true when a new report is ready (shows green dot on Report tab)
  const [hasNewReport, setHasNewReport] = useState(false);

  // time: current time, updated every second for the clock in header
  const [time, setTime] = useState(new Date());

  // ============================================================
  // Clock effect
  // Update the time state every 1000ms (1 second).
  // ============================================================
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // ============================================================
  // Callback passed to InvestigationTab
  // Called when a report has been generated.
  // ============================================================
  const handleReportGenerated = (inv: Investigation) => {
    setInvestigation(inv);       // Save the investigation for Report tab
    setHasNewReport(true);       // Show "new report" notification dot
  };

  // ============================================================
  // Tab change handler
  // When user clicks a tab, update activeTab.
  // If Report tab is clicked, clear the "new report" dot.
  // ============================================================
  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId);
    if (tabId === 'report') setHasNewReport(false);
  };

  // ============================================================
  // RENDER
  // ============================================================
  return (
    // Outer wrapper: full height, dark background, vertical flex layout
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* ==================== TOP HEADER ==================== */}
      <header className="bg-bg-secondary border-b border-border-secondary sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            {/* ----- LOGO & BRAND ----- */}
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-accent-blue to-accent-cyan rounded-lg">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-sm font-bold text-text-primary tracking-tight">
                  AI SRE Copilot
                </h1>
                <p className="text-[10px] text-text-muted -mt-0.5">Enterprise Incident Intelligence</p>
              </div>
            </div>

            {/* ----- NAVIGATION TABS ----- */}
            <nav className="flex items-center">
              <div className="flex bg-bg-primary rounded-lg p-1 gap-0.5">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-accent-blue text-white shadow-lg shadow-accent-blue/20'
                        : 'text-text-muted hover:text-text-secondary hover:bg-bg-hover'
                    }`}
                  >
                    {tab.icon}
                    <span className="hidden md:inline">{tab.label}</span>
                    {/* Green notification dot for new report */}
                    {tab.id === 'report' && hasNewReport && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" />
                    )}
                  </button>
                ))}
              </div>
            </nav>

            {/* ----- RIGHT SIDE: STATUS, NOTIFICATIONS, USER ----- */}
            <div className="flex items-center gap-3">
              {/* Active incident badge */}
              {activeIncident ? (
                <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <Activity className="w-3 h-3 text-red-400 animate-pulse" />
                  <span className="text-[11px] text-red-400 font-medium">P1 Active</span>
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span className="text-[11px] text-emerald-400 font-medium">All Clear</span>
                </div>
              )}

              {/* Notification bell icon */}
              <button className="relative p-2 rounded-lg hover:bg-bg-hover transition-colors">
                <Bell className="w-4 h-4 text-text-muted" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full" />
              </button>

              {/* User profile */}
              <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-border-secondary">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center">
                  <span className="text-[11px] font-bold text-white">SR</span>
                </div>
                <div className="hidden lg:block">
                  <p className="text-xs font-medium text-text-primary">SRE On-Call</p>
                  <p className="text-[10px] text-text-muted">{time.toLocaleTimeString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== MAIN CONTENT AREA ==================== */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6">
        {/* Only render the active tab component */}
        {activeTab === 'dashboard' && <DashboardTab />}
        {activeTab === 'logs' && <LogsTab />}
        {activeTab === 'metrics' && <MetricsTab />}
        {activeTab === 'investigation' && (
          <InvestigationTab onReportGenerated={handleReportGenerated} />
        )}
        {activeTab === 'report' && <ReportTab investigation={investigation} />}
      </main>

      {/* ==================== FOOTER ==================== */}
      <footer className="border-t border-border-secondary bg-bg-secondary">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Fake system status indicators */}
            <div className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-emerald-400" />
              <span className="text-[11px] text-text-muted">System Healthy</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[11px] text-text-muted">API: Connected</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[11px] text-text-muted">LLM: Ready</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[11px] text-text-muted">ChromaDB: Online</span>
            </div>
          </div>
          <p className="text-[11px] text-text-muted">
            Enterprise AI SRE Copilot v1.0 • LangGraph + Gemini + ChromaDB
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
