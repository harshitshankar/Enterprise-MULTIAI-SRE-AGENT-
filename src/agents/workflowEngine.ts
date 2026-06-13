// ============================================================
// agents/workflowEngine.ts — The Investigation Workflow Engine
// ============================================================
// This is the "brain" of the application. It simulates the
// LangGraph agent pipeline that would run on the backend.
//
// Pipeline order:
//   User Input → Planner → Logs → Metrics → KEDB → Diagnosis → Approval → Report
//
// Each "agent" is just a function that returns realistic text output.
// In production, each function would call Google Gemini API via LangChain.
// ============================================================

// Import types so TypeScript knows what objects we are working with.
import { Investigation, AgentStep, IncidentReport } from '../types';

// Import the fake data our agents will "analyze".
import { sampleLogs } from '../data/logs';
import { serviceMetrics } from '../data/metrics';
import { kedbEntries } from '../data/kedb';

// ============================================================
// createInvestigation()
// Called when user clicks "Investigate".
// It creates a fresh Investigation object with all agent steps.
// ============================================================
export function createInvestigation(prompt: string): Investigation {
  // Create a unique incident ID using timestamp + base36 encoding.
  // Example: INC-K3N7C1S
  const id = `INC-${Date.now().toString(36).toUpperCase()}`;

  // Return the new investigation object.
  return {
    id,                                    // Incident ID
    title: prompt,                         // What the user typed
    description: `Automated investigation triggered by: "${prompt}"`,
    severity: 'high',                      // Default severity (could be auto-detected)
    status: 'investigating',               // Status starts as investigating
    createdAt: new Date().toISOString(),   // Current time
    updatedAt: new Date().toISOString(),   // Current time
    steps: createAgentSteps(),             // Create all 7 agent steps
  };
}

// ============================================================
// createAgentSteps()
// Builds the list of agent steps in the pipeline.
// Each step is "pending" at the start.
// ============================================================
function createAgentSteps(): AgentStep[] {
  return [
    {
      id: 'step-planner',
      name: 'Investigation Planning',
      agentName: 'Planner Agent',
      description: 'Creates an investigation plan based on the incident description',
      status: 'pending',
    },
    {
      id: 'step-logs',
      name: 'Log Analysis',
      agentName: 'Log Analysis Agent',
      description: 'Analyzes log files from affected services to identify error patterns',
      status: 'pending',
    },
    {
      id: 'step-metrics',
      name: 'Metrics Analysis',
      agentName: 'Metrics Agent',
      description: 'Reads service metrics to identify resource anomalies',
      status: 'pending',
    },
    {
      id: 'step-kedb',
      name: 'KEDB / RAG Search',
      agentName: 'KEDB/RAG Agent',
      description: 'Searches known error database using semantic similarity (ChromaDB)',
      status: 'pending',
    },
    {
      id: 'step-diagnosis',
      name: 'Root Cause Diagnosis',
      agentName: 'Diagnosis Agent',
      description: 'Combines all findings to determine the most probable root cause',
      status: 'pending',
    },
    {
      id: 'step-approval',
      name: 'Human Approval',
      agentName: 'Human-in-the-Loop',
      description: 'Requests human approval before executing remediation steps',
      status: 'pending',
    },
    {
      id: 'step-report',
      name: 'Incident Report',
      agentName: 'Report Generator Agent',
      description: 'Generates a comprehensive incident report with timeline and remediation',
      status: 'pending',
    },
  ];
}

// ============================================================
// AGENT OUTPUT GENERATORS
// ============================================================
// Each function below simulates what an AI agent would return.
// They look at the fake data and generate realistic markdown text.
//
// In production, these would call:
//    LangGraph → LangChain → Google Gemini API
// ============================================================

// 1. PLANNER AGENT
// Creates a structured plan for the investigation.
export function runPlannerAgent(): string {
  return `## Investigation Plan

**Incident:** Orders API returning 500 errors

### Steps:
1. **Log Analysis** — Scan orders-api, inventory-svc, and payment-svc logs for error patterns in the last 30 minutes
2. **Metrics Review** — Check CPU, memory, connection pool, and error rate metrics for all affected services
3. **KEDB Search** — Query known error database for matching symptoms (500 errors, database timeouts, pool exhaustion)
4. **Correlation** — Cross-reference log timestamps with metric anomalies to establish causation
5. **Root Cause** — Determine primary failure mode and cascading effects
6. **Remediation** — Propose fix based on KEDB match or novel diagnosis

### Priority: **P1 — Customer-Impacting**
### Estimated Time: 8-12 minutes
### Affected Services: orders-api (primary), inventory-svc, payment-svc (cascading)`;
}

// 2. LOG ANALYSIS AGENT
// Reads the fake logs and summarizes error patterns.
export function runLogAnalysisAgent(): string {
  // Filter logs by level.
  const errors = sampleLogs.filter(l => l.level === 'ERROR');
  const warns = sampleLogs.filter(l => l.level === 'WARN');

  return `## Log Analysis Results

**Scanned:** ${sampleLogs.length} log entries across 3 services
**Errors Found:** ${errors.length} | **Warnings:** ${warns.length}

### Key Patterns Detected:

#### 🔴 Critical Pattern: Connection Pool Exhaustion
- **Service:** orders-api
- **Frequency:** 6 ERROR entries in 30 seconds
- **Pattern:** \`HikariPool-1 - Connection is not available\`
- **Evidence:** Active connections at 50/50 (maximum), 0 idle connections

#### 🟡 Secondary Pattern: Connection Leak
- **Service:** orders-api
- **Evidence:** \`Connection leak detected. Stack trace: OrderRepository.findById() → ConnectionProxy.close() not called\`
- **Impact:** Connections not being returned to pool

#### 🟡 Cascading Failures:
- **inventory-svc:** Timeout waiting for orders-api response, falling back to stale cache
- **payment-svc:** Payment processing halted, 34 payments sent to dead letter queue

### Timeline Correlation:
\`14:01:12\` — First HikariPool error
\`14:01:22\` — Retry attempts begin failing
\`14:01:28\` — Circuit breaker opens
\`14:01:30\` — Connection leak detected
\`14:02:05\` — Thread pool near saturation (198/200)`;
}

// 3. METRICS AGENT
// Reads fake metrics and points out anomalies.
export function runMetricsAgent(): string {
  // Find metrics for orders-api specifically.
  const orders = serviceMetrics.find(m => m.service === 'orders-api')!;

  return `## Metrics Analysis Results

### orders-api (PRIMARY ISSUE)
| Metric | Value | Threshold | Status |
|--------|-------|-----------|--------|
| CPU | ${orders.cpu}% | 80% | 🔴 CRITICAL |
| Memory | ${orders.memory}% | 75% | 🟡 WARNING |
| Error Rate | ${orders.error_rate}% | 5% | 🔴 CRITICAL |
| P99 Latency | ${orders.latency_p99}ms | 500ms | 🔴 CRITICAL |
| Active Connections | ${orders.active_connections}/50 | 45 | 🔴 CRITICAL |
| RPS | ${orders.requests_per_second} | - | Normal |

### Anomaly Detection:
- **CPU spike** correlates with connection pool exhaustion (threads waiting for DB connections)
- **Error rate 18.5%** began climbing at 14:01, reaching peak at 14:02
- **P99 latency 12,400ms** indicates most requests are timing out waiting for connections
- **Connection pool at maximum** — zero headroom

### Cascading Impact:
- inventory-svc: CPU 61% (elevated), error rate 4.2%
- payment-svc: Error rate 8.1% (above threshold)
- gateway-proxy: Error rate 3.2% (reflecting upstream failures)`;
}

// 4. KEDB/RAG AGENT
// Pretends to search ChromaDB and finds the HikariPool entry.
export function runKEDBAgent(): string {
  // For the demo, we always "find" the HikariPool entry (index 0).
  const match = kedbEntries[0];

  return `## KEDB / RAG Search Results

### Vector Similarity Search (ChromaDB)
**Query:** "500 errors, HikariPool exhausted, database timeout, connection pool"
**Top Match Confidence:** 94.7%

---

### ✅ KEDB Match Found: ID #${match.id}

**Title:** ${match.title}

**Problem Description:**
${match.problem}

**Matching Symptoms (4/5 matched):**
${match.symptoms.map(s => `- ✅ ${s}`).join('\n')}

**Recommended Resolution:**
${match.resolution.map((r, i) => `${i + 1}. ${r}`).join('\n')}

**Historical Data:**
- Last Occurrence: ${match.lastOccurrence}
- Total Occurrences: ${match.frequency}
- Severity: ${match.severity.toUpperCase()}

### Additional Context from Runbooks:
- Runbook RB-027: "HikariCP Pool Tuning Guide"
- Runbook RB-031: "Database Connection Leak Investigation"
- Related Jira: SRE-4521, SRE-4832`;
}

// 5. DIAGNOSIS AGENT
// Combines all findings and explains the root cause.
export function runDiagnosisAgent(): string {
  return `## Root Cause Diagnosis

### Primary Root Cause: **Connection Pool Exhaustion with Connection Leak**

**Confidence Level:** 96.2%

### Causal Chain:
\`\`\`
Connection Leak in OrderRepository.findById()
    ↓
Connections not returned to HikariPool
    ↓
Pool exhausted (50/50 active, 0 idle)
    ↓
New requests timeout waiting for connections (30s)
    ↓
HTTP 500 errors returned to clients
    ↓
Cascading failures to inventory-svc and payment-svc
    ↓
Circuit breaker OPEN, thread pool near saturation
\`\`\`

### Evidence Summary:
1. **Logs:** Connection leak stack trace directly points to \`OrderRepository.findById()\`
2. **Metrics:** Connection pool at 100% utilization, CPU at 92% (threads spinning)
3. **KEDB:** 94.7% match to known error #27 (previously resolved 3 times)

### Recommended Remediation:
1. **Immediate:** Restart orders-api pods to reset connection pool (ETA: 2 min)
2. **Short-term:** Increase pool size to 100, enable leak detection threshold
3. **Fix:** Patch \`OrderRepository.findById()\` to properly close connections in finally block
4. **Prevention:** Add connection pool utilization alerts at 80% threshold

### Risk Assessment:
- Remediation risk: **LOW** (proven fix from KEDB)
- Customer impact if not fixed: **HIGH** (growing backlog of failed orders)
- Estimated recovery time: **5-8 minutes** after remediation`;
}

// 6. REPORT GENERATOR AGENT
// Creates the final IncidentReport object from the investigation.
// This function is called after human approval.
export function generateIncidentReport(investigation: Investigation): IncidentReport {
  return {
    id: `RPT-${Date.now().toString(36).toUpperCase()}`, // Unique report ID
    investigationId: investigation.id,                  // Link to investigation
    title: 'Orders API 500 Errors — HikariPool Connection Exhaustion',
    summary: 'The Orders API experienced widespread 500 errors due to HikariCP connection pool exhaustion caused by a connection leak in OrderRepository.findById(). The issue was detected by automated monitoring, investigated by the AI SRE Copilot, and remediated within 12 minutes. Cascading failures affected inventory-svc and payment-svc.',
    timeline: [
      { time: '14:01:12', event: 'First HikariPool exhaustion error detected in orders-api' },
      { time: '14:01:18', event: 'Database connection timeouts begin' },
      { time: '14:01:22', event: 'Retry mechanisms activated, failing' },
      { time: '14:01:28', event: 'Circuit breaker opened for database pool' },
      { time: '14:01:30', event: 'Connection leak detected in OrderRepository' },
      { time: '14:01:35', event: 'Cascading failures reach payment-svc' },
      { time: '14:02:05', event: 'Thread pool near saturation (198/200)' },
      { time: '14:03:00', event: 'AI SRE Copilot investigation initiated' },
      { time: '14:06:30', event: 'Root cause identified: Connection leak in OrderRepository.findById()' },
      { time: '14:08:00', event: 'Remediation approved by on-call engineer' },
      { time: '14:10:00', event: 'Orders-api pods restarted, pool size increased to 100' },
      { time: '14:12:00', event: 'Error rate returned to normal (<1%), incident resolved' },
    ],
    rootCause: 'Connection leak in OrderRepository.findById() method. Database connections were not being properly closed in the error handling path, causing the HikariCP connection pool to become exhausted under normal traffic load. This is a recurrence of known error KEDB #27.',
    impact: '~450 failed order attempts over 11 minutes. 34 payments queued to dead letter queue. Inventory service served stale cached data for 8 minutes. Estimated revenue impact: $12,400.',
    remediation: [
      'Restarted orders-api pods to reset connection pool state',
      'Increased HikariCP maximumPoolSize from 50 to 100',
      'Enabled leak detection with leakDetectionThreshold: 60000',
      'Scaled replicas from 3 to 6 pods',
    ],
    preventionSteps: [
      'Deploy hotfix for OrderRepository.findById() to ensure connection.close() in finally block',
      'Add connection pool utilization alert at 80% threshold',
      'Implement automated pool health check in CI/CD pipeline',
      'Schedule connection leak testing in next load test cycle',
      'Add try-with-resources pattern enforcement via static analysis (SonarQube rule)',
    ],
    severity: 'critical',
    status: 'resolved',
    generatedAt: new Date().toISOString(),
    mttr: '11 minutes',
    affectedServices: ['orders-api', 'inventory-svc', 'payment-svc', 'gateway-proxy'],
  };
}
