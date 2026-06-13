// ============================================================
// data/logs.ts — Simulated Log Data
// ============================================================
// This file contains FAKE log entries that pretend to come from
// a real log aggregation system like Splunk or ELK.
//
// In production, this data would come from an API call like:
//    GET https://splunk.company.com/api/logs?service=orders-api
// ============================================================

// Import the LogEntry type so TypeScript knows the shape of each log.
import { LogEntry } from '../types';

// Export an array of fake log entries.
// Each object must match the LogEntry interface from types.ts.
export const sampleLogs: LogEntry[] = [
  // ========== ORDERS API LOGS ==========
  // These show the main problem: HikariCP connection pool exhaustion.
  {
    id: 'log-001',
    timestamp: '2026-06-13T14:01:12Z',
    service: 'orders-api',
    level: 'ERROR',
    message: 'HikariPool-1 - Connection is not available, request timed out after 30000ms',
    traceId: 'trace-abc-001',
  },
  {
    id: 'log-002',
    timestamp: '2026-06-13T14:01:15Z',
    service: 'orders-api',
    level: 'ERROR',
    message: 'Database connection pool exhausted. Active: 50/50, Idle: 0',
    traceId: 'trace-abc-002',
  },
  {
    id: 'log-003',
    timestamp: '2026-06-13T14:01:18Z',
    service: 'orders-api',
    level: 'ERROR',
    message: 'java.sql.SQLTransientConnectionException: HikariPool-1 - Connection is not available',
    traceId: 'trace-abc-003',
  },
  {
    id: 'log-004',
    timestamp: '2026-06-13T14:01:22Z',
    service: 'orders-api',
    level: 'WARN',
    message: 'Retry attempt 1/3 failed for order creation. Backing off 2000ms',
    traceId: 'trace-abc-004',
  },
  {
    id: 'log-005',
    timestamp: '2026-06-13T14:01:25Z',
    service: 'orders-api',
    level: 'ERROR',
    message: 'HTTP 500 Internal Server Error returned for POST /api/v1/orders',
    traceId: 'trace-abc-005',
  },
  {
    id: 'log-006',
    timestamp: '2026-06-13T14:01:28Z',
    service: 'orders-api',
    level: 'WARN',
    message: 'Circuit breaker OPEN for database-pool after 10 consecutive failures',
    traceId: 'trace-abc-006',
  },
  {
    id: 'log-007',
    timestamp: '2026-06-13T14:01:30Z',
    service: 'orders-api',
    level: 'ERROR',
    message: 'Connection leak detected. Stack trace: OrderRepository.findById() -> ConnectionProxy.close() not called',
    traceId: 'trace-abc-007',
  },
  {
    id: 'log-008',
    timestamp: '2026-06-13T14:01:35Z',
    service: 'orders-api',
    level: 'ERROR',
    message: 'Database timeout after 30s. Query: SELECT * FROM orders WHERE status = PENDING',
    traceId: 'trace-abc-008',
  },
  {
    id: 'log-009',
    timestamp: '2026-06-13T14:02:01Z',
    service: 'orders-api',
    level: 'INFO',
    message: 'Health check endpoint /actuator/health returning DOWN',
    traceId: 'trace-abc-009',
  },
  {
    id: 'log-010',
    timestamp: '2026-06-13T14:02:05Z',
    service: 'orders-api',
    level: 'WARN',
    message: 'Thread pool saturation detected. Active threads: 198/200',
    traceId: 'trace-abc-010',
  },

  // ========== INVENTORY SERVICE LOGS ==========
  // These show CASCADING failures caused by orders-api being down.
  {
    id: 'log-011',
    timestamp: '2026-06-13T14:01:20Z',
    service: 'inventory-svc',
    level: 'WARN',
    message: 'Timeout waiting for response from orders-api: GET /api/v1/orders/stock-check',
    traceId: 'trace-def-001',
  },
  {
    id: 'log-012',
    timestamp: '2026-06-13T14:01:25Z',
    service: 'inventory-svc',
    level: 'ERROR',
    message: 'Failed to sync inventory with orders service. ConnectionRefusedException',
    traceId: 'trace-def-002',
  },
  {
    id: 'log-013',
    timestamp: '2026-06-13T14:01:30Z',
    service: 'inventory-svc',
    level: 'WARN',
    message: 'Stale inventory cache detected. Last sync: 15 minutes ago',
    traceId: 'trace-def-003',
  },
  {
    id: 'log-014',
    timestamp: '2026-06-13T14:01:45Z',
    service: 'inventory-svc',
    level: 'INFO',
    message: 'Falling back to cached inventory data for region us-east-1',
    traceId: 'trace-def-004',
  },
  {
    id: 'log-015',
    timestamp: '2026-06-13T14:02:00Z',
    service: 'inventory-svc',
    level: 'WARN',
    message: 'Request queue depth increasing: 245 pending requests',
    traceId: 'trace-def-005',
  },

  // ========== PAYMENT SERVICE LOGS ==========
  // These show downstream impact from orders-api failures.
  {
    id: 'log-016',
    timestamp: '2026-06-13T14:01:35Z',
    service: 'payment-svc',
    level: 'WARN',
    message: 'Order validation failed: upstream orders-api returned 500',
    traceId: 'trace-ghi-001',
  },
  {
    id: 'log-017',
    timestamp: '2026-06-13T14:01:40Z',
    service: 'payment-svc',
    level: 'ERROR',
    message: 'Payment processing halted: cannot verify order ID ord-78234',
    traceId: 'trace-ghi-002',
  },
  {
    id: 'log-018',
    timestamp: '2026-06-13T14:01:50Z',
    service: 'payment-svc',
    level: 'WARN',
    message: 'Enqueueing 34 pending payments to dead letter queue',
    traceId: 'trace-ghi-003',
  },
  {
    id: 'log-019',
    timestamp: '2026-06-13T14:02:10Z',
    service: 'payment-svc',
    level: 'INFO',
    message: 'Payment gateway connection healthy. Issue is upstream.',
    traceId: 'trace-ghi-004',
  },
  {
    id: 'log-020',
    timestamp: '2026-06-13T14:02:15Z',
    service: 'payment-svc',
    level: 'WARN',
    message: 'Customer-facing error rate increased to 12.4% (threshold: 5%)',
    traceId: 'trace-ghi-005',
  },
];
