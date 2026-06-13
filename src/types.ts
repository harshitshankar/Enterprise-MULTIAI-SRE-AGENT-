// ============================================================
// types.ts — Type Definitions (The "Shape" of Our Data)
// ============================================================
// TypeScript uses "types" to describe what our data looks like.
// Think of this file as a dictionary that says:
// "A LogEntry MUST have a timestamp, service, level, and message."
//
// This helps catch bugs. If we accidentally use a wrong property,
// TypeScript will warn us before the app breaks.
// ============================================================

// ============================================================
// Basic String Literal Types
// ============================================================
// These are lists of allowed values.
// Instead of allowing any random string, we limit to these options.

/** How serious an incident or log entry is */
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

/** The current state of an incident investigation */
export type IncidentStatus = 'open' | 'investigating' | 'mitigating' | 'resolved' | 'closed';

/** The status of one agent step in the workflow */
export type AgentStepStatus =
  | 'pending'     // Step has not started yet
  | 'running'     // Step is currently working
  | 'completed'   // Step finished successfully
  | 'failed'      // Step failed
  | 'awaiting_approval'; // Step paused for human decision

// ============================================================
// Data Object Types
// ============================================================
// Each "interface" below describes one kind of object in our app.

/**
 * LogEntry — One line from a log file.
 * Example: "2026-06-13 14:01 ERROR orders-api HikariPool exhausted"
 */
export interface LogEntry {
  id: string;              // Unique ID for this log line
  timestamp: string;       // When the log was written (ISO date string)
  service: string;         // Which service wrote it (orders-api, payment-svc, etc.)
  level: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG'; // How serious this log is
  message: string;         // The actual log text
  traceId?: string;        // Optional ID to trace a request across services
}

/**
 * ServiceMetrics — A snapshot of performance numbers for one service.
 * Example: CPU 92%, memory 84%, error rate 18%.
 */
export interface ServiceMetrics {
  service: string;         // Service name
  cpu: number;             // CPU usage percentage (0-100)
  memory: number;          // Memory usage percentage (0-100)
  error_rate: number;      // Percentage of failed requests
  latency_p99: number;     // P99 latency in milliseconds (99% of requests are faster than this)
  requests_per_second: number; // Current traffic volume
  active_connections: number;  // Open database/network connections
  uptime_hours: number;    // How long the service has been running
  health: 'healthy' | 'degraded' | 'critical'; // Overall health status
}

/**
 * KEDBEntry — Known Error Database entry.
 * These are documented problems that happened before, with solutions.
 * In production, ChromaDB would store these as vectors for semantic search.
 */
export interface KEDBEntry {
  id: number;              // Known error ID number
  title: string;           // Short name of the problem
  problem: string;         // Detailed problem description
  symptoms: string[];      // List of signs that indicate this problem
  resolution: string[];    // List of steps to fix it
  services: string[];      // Which services this error affects
  severity: Severity;      // How serious this error is
  lastOccurrence?: string; // When it last happened (optional)
  frequency: number;       // How many times it has happened
}

/**
 * AgentStep — One step in the investigation pipeline.
 * Each step is run by a different "agent" (simulated AI worker).
 */
export interface AgentStep {
  id: string;              // Unique step ID
  name: string;            // Human-readable step name
  agentName: string;       // Name of the agent running this step
  description: string;     // What this step does
  status: AgentStepStatus; // Current status of the step
  output?: string;         // The result/output text from the agent (optional until complete)
  startedAt?: string;      // When the step started (ISO date string)
  completedAt?: string;    // When the step finished (ISO date string)
  duration?: number;       // How many seconds the step took
  details?: Record<string, unknown>; // Extra data we might want to store
}

/**
 * Investigation — The full incident investigation object.
 * This tracks everything from start to finish.
 */
export interface Investigation {
  id: string;              // Incident investigation ID
  title: string;           // What the user typed as the incident
  description: string;     // Auto-generated description
  severity: Severity;      // How serious the incident is
  status: IncidentStatus;  // Current state of the incident
  createdAt: string;       // When investigation was created
  updatedAt: string;       // When it was last updated
  steps: AgentStep[];      // List of all agent steps
  rootCause?: string;      // Final root cause (added by Diagnosis Agent)
  remediation?: string[];  // Steps to fix the issue
  approved?: boolean;      // Did a human approve remediation?
  report?: IncidentReport; // Final generated report
}

/**
 * IncidentReport — The final document produced after investigation.
 * This is what managers and post-mortem meetings use.
 */
export interface IncidentReport {
  id: string;              // Report ID
  investigationId: string; // Links back to the investigation
  title: string;           // Report title
  summary: string;         // Short executive summary
  timeline: { time: string; event: string }[]; // Ordered list of events
  rootCause: string;       // Root cause explanation
  impact: string;          // Business/technical impact
  remediation: string[];   // What was done to fix it
  preventionSteps: string[]; // How to prevent it in the future
  severity: Severity;      // Incident severity
  status: IncidentStatus;  // Final incident status
  generatedAt: string;     // When the report was created
  mttr: string;            // Mean Time To Recover
  affectedServices: string[]; // List of services affected
}

/**
 * DashboardData — Summary numbers shown on the main dashboard.
 */
export interface DashboardData {
  totalIncidents: number;
  activeIncidents: number;
  mttr: string;
  resolvedToday: number;
  serviceHealth: { name: string; health: 'healthy' | 'degraded' | 'critical' }[];
  recentAlerts: { time: string; message: string; severity: Severity }[];
}

// ============================================================
// Tab IDs
// ============================================================
// These are the names of the tabs in the top navigation.
// Using a type here prevents typos in tab names.

export type TabId = 'dashboard' | 'logs' | 'metrics' | 'investigation' | 'report';
