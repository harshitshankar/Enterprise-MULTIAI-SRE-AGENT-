// ============================================================
// tabs/InvestigationTab.tsx — AI Investigation Workflow Tab
// ============================================================
// This is the MAIN feature of the app. It lets users type an incident
// description, then runs a simulated LangGraph agent pipeline step-by-step.
//
// PIPELINE:
//   User Input → Planner Agent → Log Analysis → Metrics → KEDB/RAG
//              → Diagnosis → Human Approval → Incident Report
//
// WHAT IT DOES:
// - Accepts user input
// - Runs each agent with a fake processing delay
// - Streams agent output text character-by-character
// - Pauses at human approval step
// - Generates final report
//
// WHAT IT IMPORTS:
// - React hooks (useState, useEffect, useRef)
// - Lucide icons
// - Investigation workflow engine
// - MarkdownRenderer component
// ============================================================

import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Bot,
  CheckCircle2,
  Circle,
  Loader2,
  Brain,
  FileSearch,
  BarChart3,
  Database,
  Stethoscope,
  UserCheck,
  FileText,
  ChevronDown,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Investigation, AgentStep } from '../types';
import {
  createInvestigation,
  runPlannerAgent,
  runLogAnalysisAgent,
  runMetricsAgent,
  runKEDBAgent,
  runDiagnosisAgent,
  generateIncidentReport,
} from '../agents/workflowEngine';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

// ============================================================
// Icon mapping for each agent step
// ============================================================
const stepIcons: Record<string, React.ReactNode> = {
  'step-planner': <Brain className="w-5 h-5" />,
  'step-logs': <FileSearch className="w-5 h-5" />,
  'step-metrics': <BarChart3 className="w-5 h-5" />,
  'step-kedb': <Database className="w-5 h-5" />,
  'step-diagnosis': <Stethoscope className="w-5 h-5" />,
  'step-approval': <UserCheck className="w-5 h-5" />,
  'step-report': <FileText className="w-5 h-5" />,
};

// ============================================================
// Color themes for each step (active and completed states)
// ============================================================
const stepColors: Record<string, { active: string; complete: string }> = {
  'step-planner': { active: 'text-blue-400 bg-blue-500/10 border-blue-500/30', complete: 'text-blue-400 bg-blue-500/20 border-blue-400' },
  'step-logs': { active: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30', complete: 'text-cyan-400 bg-cyan-500/20 border-cyan-400' },
  'step-metrics': { active: 'text-amber-400 bg-amber-500/10 border-amber-500/30', complete: 'text-amber-400 bg-amber-500/20 border-amber-400' },
  'step-kedb': { active: 'text-purple-400 bg-purple-500/10 border-purple-500/30', complete: 'text-purple-400 bg-purple-500/20 border-purple-400' },
  'step-diagnosis': { active: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30', complete: 'text-emerald-400 bg-emerald-500/20 border-emerald-400' },
  'step-approval': { active: 'text-orange-400 bg-orange-500/10 border-orange-500/30', complete: 'text-orange-400 bg-orange-500/20 border-orange-400' },
  'step-report': { active: 'text-pink-400 bg-pink-500/10 border-pink-500/30', complete: 'text-pink-400 bg-pink-500/20 border-pink-400' },
};

// ============================================================
// Props interface
// onReportGenerated: callback when report is ready
//                   it tells App.tsx to switch report tab notification
// ============================================================
interface InvestigationTabProps {
  onReportGenerated: (investigation: Investigation) => void;
}

// ============================================================
// Main InvestigationTab component
// ============================================================
export const InvestigationTab: React.FC<InvestigationTabProps> = ({ onReportGenerated }) => {
  // ----- STATE -----
  const [prompt, setPrompt] = useState('Orders API is returning 500 errors.');
  const [investigation, setInvestigation] = useState<Investigation | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isRunning, setIsRunning] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());
  const [streamingText, setStreamingText] = useState('');
  const [awaitingApproval, setAwaitingApproval] = useState(false);

  // Ref for scrolling to bottom of workflow panel.
  const scrollRef = useRef<HTMLDivElement>(null);

  // ============================================================
  // Auto-scroll effect
  // Whenever currentStepIndex or streamingText changes, scroll down.
  // ============================================================
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentStepIndex, streamingText]);

  // ============================================================
  // streamText() — Simulates typing effect for agent output
  //
  // Returns a Promise that resolves when all text is "typed".
  // It updates streamingText state chunk by chunk.
  // ============================================================
  const streamText = (text: string): Promise<string> => {
    return new Promise((resolve) => {
      let index = 0;
      const chunkSize = 3; // Add 3 characters per tick
      const interval = setInterval(() => {
        index += chunkSize;
        if (index >= text.length) {
          setStreamingText(text);
          clearInterval(interval);
          resolve(text);
        } else {
          setStreamingText(text.slice(0, index));
        }
      }, 10); // New chunk every 10ms
    });
  };

  // ============================================================
  // startInvestigation() — Main workflow runner
  // Called when user clicks the Investigate button.
  // ============================================================
  const startInvestigation = async () => {
    // Don't run if prompt is empty.
    if (!prompt.trim()) return;

    setIsRunning(true);
    setExpandedSteps(new Set());
    setStreamingText('');

    // Create a fresh investigation object from user prompt.
    const inv = createInvestigation(prompt);
    setInvestigation(inv);

    // List of agent functions that produce output (except approval/report).
    const agentOutputs = [
      runPlannerAgent,
      runLogAnalysisAgent,
      runMetricsAgent,
      runKEDBAgent,
      runDiagnosisAgent,
    ];

    // Loop through every step in the investigation.
    for (let i = 0; i < inv.steps.length; i++) {
      const step = inv.steps[i];

      // ----- HUMAN APPROVAL STEP -----
      // Pause here and wait for user to click Approve/Reject.
      if (step.id === 'step-approval') {
        setCurrentStepIndex(i);
        inv.steps[i] = { ...inv.steps[i], status: 'awaiting_approval', startedAt: new Date().toISOString() };
        setInvestigation({ ...inv });
        setAwaitingApproval(true);
        setExpandedSteps(prev => new Set([...prev, step.id]));
        return; // Exit function — will resume in handleApproval()
      }

      // ----- REPORT STEP -----
      // Skip here, will run after approval.
      if (step.id === 'step-report') continue;

      // ----- NORMAL AGENT STEP -----
      // 1. Mark as running
      setCurrentStepIndex(i);
      inv.steps[i] = { ...inv.steps[i], status: 'running', startedAt: new Date().toISOString() };
      setInvestigation({ ...inv });
      setExpandedSteps(prev => new Set([...prev, step.id]));
      setStreamingText('');

      // 2. Simulate processing delay (800ms)
      await new Promise(r => setTimeout(r, 800));

      // 3. Get agent output text
      const output = agentOutputs[i]();

      // 4. Stream the output to the screen
      await streamText(output);

      // 5. Mark step as completed with output and duration
      const completedAt = new Date().toISOString();
      inv.steps[i] = {
        ...inv.steps[i],
        status: 'completed',
        output,
        completedAt,
        duration: Math.random() * 3 + 1,
      };
      setInvestigation({ ...inv });

      // 6. Small pause before next step
      await new Promise(r => setTimeout(r, 400));
    }
  };

  // ============================================================
  // handleApproval() — Called when user clicks Approve or Reject
  // ============================================================
  const handleApproval = async (approved: boolean) => {
    if (!investigation) return;

    setAwaitingApproval(false);

    // Create a copy so we can update state.
    const inv = { ...investigation };
    const approvalIdx = inv.steps.findIndex(s => s.id === 'step-approval');

    // Update approval step status and output.
    inv.steps[approvalIdx] = {
      ...inv.steps[approvalIdx],
      status: approved ? 'completed' : 'failed',
      completedAt: new Date().toISOString(),
      output: approved
        ? '✅ Remediation approved by on-call engineer.\n\nApproved actions:\n1. Restart orders-api pods\n2. Increase connection pool size to 100\n3. Enable leak detection\n4. Scale replicas to 6'
        : '❌ Remediation rejected. Escalating to senior on-call.',
      duration: 0,
    };
    inv.approved = approved;
    setInvestigation({ ...inv });

    // If approved, continue to report generation.
    if (approved) {
      await new Promise(r => setTimeout(r, 600));

      const reportIdx = inv.steps.findIndex(s => s.id === 'step-report');
      setCurrentStepIndex(reportIdx);
      inv.steps[reportIdx] = { ...inv.steps[reportIdx], status: 'running', startedAt: new Date().toISOString() };
      setInvestigation({ ...inv });
      setExpandedSteps(prev => new Set([...prev, 'step-report']));
      setStreamingText('');

      await new Promise(r => setTimeout(r, 800));

      // Generate the final report object.
      const report = generateIncidentReport(inv);
      inv.report = report;

      // Build the output text shown during streaming.
      const reportOutput = `## Incident Report Generated\n\n**Report ID:** ${report.id}\n**Title:** ${report.title}\n\n**Summary:**\n${report.summary}\n\n**Root Cause:**\n${report.rootCause}\n\n**MTTR:** ${report.mttr}\n**Affected Services:** ${report.affectedServices.join(', ')}\n\n---\n*Full report available in the Incident Report tab.*`;

      await streamText(reportOutput);

      inv.steps[reportIdx] = {
        ...inv.steps[reportIdx],
        status: 'completed',
        output: reportOutput,
        completedAt: new Date().toISOString(),
        duration: 2.1,
      };
      inv.status = 'resolved';
      setInvestigation({ ...inv });

      // Notify parent App component that report is ready.
      onReportGenerated(inv);
    }

    setIsRunning(false);
  };

  // ============================================================
  // toggleStep() — Expand/collapse a step's output
  // ============================================================
  const toggleStep = (stepId: string) => {
    setExpandedSteps(prev => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      return next;
    });
  };

  // ============================================================
  // getStepStatusIcon() — Returns the right icon for a step status
  // ============================================================
  const getStepStatusIcon = (step: AgentStep, _index: number) => {
    switch (step.status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
      case 'running':
        return <Loader2 className="w-5 h-5 text-accent-blue animate-spin" />;
      case 'awaiting_approval':
        return <UserCheck className="w-5 h-5 text-orange-400 animate-pulse" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Circle className="w-5 h-5 text-text-muted" />;
    }
  };

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="space-y-6 animate-slide-in">
      {/* ==================== HEADER ==================== */}
      <div>
        <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-accent-cyan" />
          AI Investigation Workflow
        </h2>
        <p className="text-sm text-text-muted mt-1">
          LangGraph-powered agent pipeline • Planner → Logs → Metrics → KEDB → Diagnosis → Approval → Report
        </p>
      </div>

      {/* ==================== INPUT BOX ==================== */}
      <div className="bg-bg-card border border-border-secondary rounded-xl p-5">
        <label className="text-sm font-medium text-text-secondary block mb-2">
          Describe the incident
        </label>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Bot className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !isRunning && startInvestigation()}
              placeholder="e.g., Orders API is returning 500 errors"
              disabled={isRunning}
              className="w-full pl-11 pr-4 py-3 bg-bg-primary border border-border-secondary rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue disabled:opacity-50 transition-colors"
            />
          </div>
          <button
            onClick={startInvestigation}
            disabled={isRunning || !prompt.trim()}
            className="px-6 py-3 bg-accent-blue hover:bg-blue-600 disabled:bg-blue-500/30 disabled:text-blue-300/50 text-white font-medium rounded-lg flex items-center gap-2 transition-colors"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Investigate
              </>
            )}
          </button>
        </div>

        {/* Quick prompt suggestions */}
        {!investigation && (
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              'Orders API is returning 500 errors.',
              'Payment service latency spike detected.',
              'Inventory sync is failing intermittently.',
            ].map(q => (
              <button
                key={q}
                onClick={() => setPrompt(q)}
                className="px-3 py-1.5 bg-bg-primary border border-border-secondary rounded-lg text-xs text-text-muted hover:text-text-secondary hover:border-border-primary transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ==================== WORKFLOW PIPELINE ==================== */}
      {investigation && (
        <div className="bg-bg-card border border-border-secondary rounded-xl overflow-hidden" ref={scrollRef}>
          {/* Pipeline header */}
          <div className="px-5 py-3 border-b border-border-secondary flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-accent-cyan" />
              <div>
                <p className="text-sm font-semibold text-text-primary">{investigation.id}</p>
                <p className="text-xs text-text-muted">{investigation.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-2 py-1 text-xs font-medium rounded capitalize ${
                investigation.status === 'resolved' ? 'bg-emerald-500/10 text-emerald-400' :
                investigation.status === 'investigating' ? 'bg-blue-500/10 text-blue-400' :
                'bg-amber-500/10 text-amber-400'
              }`}>
                {investigation.status}
              </span>
              <span className="text-xs text-text-muted">
                {investigation.steps.filter(s => s.status === 'completed').length}/{investigation.steps.length} steps
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1 bg-bg-primary">
            <div
              className="h-full bg-gradient-to-r from-accent-blue to-accent-cyan transition-all duration-500"
              style={{
                width: `${(investigation.steps.filter(s => s.status === 'completed').length / investigation.steps.length) * 100}%`
              }}
            />
          </div>

          {/* Steps list */}
          <div className="divide-y divide-border-secondary/50 max-h-[600px] overflow-y-auto">
            {investigation.steps.map((step, index) => {
              const isExpanded = expandedSteps.has(step.id);
              const isActive = step.status === 'running' || step.status === 'awaiting_approval';
              const colors = stepColors[step.id] || stepColors['step-planner'];
              const hasOutput = step.output || (isActive && streamingText);

              return (
                <div key={step.id} className={`${isActive ? 'bg-bg-tertiary/30' : ''}`}>
                  {/* Step header row */}
                  <div
                    className={`flex items-center gap-3 px-5 py-3.5 cursor-pointer hover:bg-bg-hover transition-colors ${
                      step.status === 'pending' ? 'opacity-40' : ''
                    }`}
                    onClick={() => hasOutput && toggleStep(step.id)}
                  >
                    {/* Status icon */}
                    {getStepStatusIcon(step, index)}

                    {/* Step icon bubble */}
                    <div className={`p-1.5 rounded-lg border ${
                      step.status === 'completed' ? colors.complete :
                      isActive ? colors.active :
                      'text-text-muted bg-bg-primary border-border-secondary'
                    }`}>
                      {stepIcons[step.id]}
                    </div>

                    {/* Step name and description */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-semibold ${
                          step.status !== 'pending' ? 'text-text-primary' : 'text-text-muted'
                        }`}>
                          {step.name}
                        </p>
                        <span className="text-xs text-text-muted">({step.agentName})</span>
                      </div>
                      <p className="text-xs text-text-muted">{step.description}</p>
                    </div>

                    {/* Duration */}
                    {step.duration !== undefined && (
                      <span className="text-xs text-text-muted font-mono">
                        {step.duration.toFixed(1)}s
                      </span>
                    )}

                    {/* Expand/collapse chevron */}
                    {hasOutput && (
                      <div className="text-text-muted">
                        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </div>
                    )}
                  </div>

                  {/* Expanded output panel */}
                  {isExpanded && hasOutput && (
                    <div className="px-5 pb-4 pt-0 animate-slide-in">
                      <div className="ml-12 p-4 bg-bg-primary rounded-xl border border-border-secondary overflow-x-auto">
                        {/* Show streaming text for active step, otherwise final output */}
                        <MarkdownRenderer
                          content={isActive && streamingText ? streamingText : (step.output || '')}
                        />
                        {/* Blinking cursor during streaming */}
                        {isActive && step.status === 'running' && (
                          <span className="inline-block w-2 h-4 bg-accent-cyan animate-pulse ml-0.5" />
                        )}
                      </div>

                      {/* Human approval buttons */}
                      {step.id === 'step-approval' && awaitingApproval && (
                        <div className="ml-12 mt-4 p-4 bg-orange-500/5 border border-orange-500/20 rounded-xl">
                          <p className="text-sm text-orange-300 font-medium mb-1">⚠️ Human Approval Required</p>
                          <p className="text-xs text-text-muted mb-4">
                            Review the diagnosis and approve the recommended remediation steps.
                            This action will initiate automated remediation.
                          </p>
                          <div className="flex gap-3">
                            <button
                              onClick={() => handleApproval(true)}
                              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg flex items-center gap-2 transition-colors"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Approve Remediation
                            </button>
                            <button
                              onClick={() => handleApproval(false)}
                              className="px-5 py-2.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 font-medium rounded-lg flex items-center gap-2 border border-red-500/20 transition-colors"
                            >
                              <XCircle className="w-4 h-4" />
                              Reject & Escalate
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== ARCHITECTURE DIAGRAM (shown before investigation) ==================== */}
      {!investigation && (
        <div className="bg-bg-card border border-border-secondary rounded-xl p-6">
          <h3 className="text-base font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Brain className="w-4 h-4 text-accent-cyan" />
            Agent Pipeline Architecture
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {[
              { name: 'User Input', icon: '👤', color: 'border-blue-500/30 bg-blue-500/5' },
              { name: 'Planner', icon: '🧠', color: 'border-blue-500/30 bg-blue-500/5' },
              { name: 'Log Analysis', icon: '📋', color: 'border-cyan-500/30 bg-cyan-500/5' },
              { name: 'Metrics', icon: '📊', color: 'border-amber-500/30 bg-amber-500/5' },
              { name: 'KEDB/RAG', icon: '🗄️', color: 'border-purple-500/30 bg-purple-500/5' },
              { name: 'Diagnosis', icon: '🔬', color: 'border-emerald-500/30 bg-emerald-500/5' },
              { name: 'Approval', icon: '✋', color: 'border-orange-500/30 bg-orange-500/5' },
              { name: 'Report', icon: '📄', color: 'border-pink-500/30 bg-pink-500/5' },
            ].map((step, i, arr) => (
              <React.Fragment key={step.name}>
                <div className={`flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border ${step.color}`}>
                  <span className="text-xl">{step.icon}</span>
                  <span className="text-xs font-medium text-text-secondary">{step.name}</span>
                </div>
                {i < arr.length - 1 && (
                  <span className="text-text-muted text-lg">→</span>
                )}
              </React.Fragment>
            ))}
          </div>
          <p className="text-center text-xs text-text-muted mt-4">
            Powered by LangGraph • Google Gemini • ChromaDB • FastAPI
          </p>
        </div>
      )}
    </div>
  );
};
