// ============================================================
// data/kedb.ts — Known Error Database (KEDB)
// ============================================================
// This file contains FAKE documented errors and resolutions.
// In production, these would be stored in ChromaDB as vectors,
// and we would search them using sentence-transformers + RAG.
//
// RAG = Retrieval-Augmented Generation
// It means: search documents → give relevant docs to AI → AI answers better.
// ============================================================

// Import the KEDBEntry type so TypeScript checks our data.
import { KEDBEntry } from '../types';

// Export the array of known error entries.
export const kedbEntries: KEDBEntry[] = [
  {
    id: 27,
    title: 'HikariPool Connection Exhaustion',
    problem: 'HikariCP connection pool becomes exhausted due to connection leaks or insufficient pool size under high load.',
    symptoms: [
      '500 Internal Server errors on API endpoints',
      'Database timeout errors in logs',
      'HikariPool-1 - Connection is not available messages',
      'Thread pool saturation',
      'Increased P99 latency',
    ],
    resolution: [
      'Increase HikariCP maximumPoolSize from 50 to 100 in application.yml',
      'Check for connection leaks using HikariCP leak detection (leakDetectionThreshold: 60000)',
      'Scale horizontal replicas from 3 to 6 pods',
      'Review and optimize long-running database queries',
      'Enable connection pool metrics in Prometheus',
    ],
    services: ['orders-api', 'inventory-svc'],
    severity: 'critical',
    lastOccurrence: '2026-04-22',
    frequency: 3, // Happened 3 times before
  },
  {
    id: 31,
    title: 'Kafka Consumer Lag Spike',
    problem: 'Kafka consumer groups fall behind on message processing causing delayed order fulfillment.',
    symptoms: [
      'Increasing consumer lag in Kafka metrics',
      'Delayed order status updates',
      'Order processing timeouts',
    ],
    resolution: [
      'Scale consumer instances horizontally',
      'Increase consumer fetch.max.bytes',
      'Check for slow downstream dependencies',
      'Consider partitioning strategy review',
    ],
    services: ['orders-api', 'notification-svc'],
    severity: 'high',
    lastOccurrence: '2026-03-15',
    frequency: 5,
  },
  {
    id: 42,
    title: 'Payment Gateway Timeout',
    problem: 'Third-party payment gateway becomes unresponsive causing payment failures.',
    symptoms: [
      'Payment processing failures',
      'HTTP 504 Gateway Timeout',
      'Increased dead letter queue depth',
    ],
    resolution: [
      'Switch to backup payment provider',
      'Increase circuit breaker timeout threshold',
      'Enable payment retry with exponential backoff',
      'Contact payment provider support',
    ],
    services: ['payment-svc'],
    severity: 'critical',
    lastOccurrence: '2026-05-01',
    frequency: 2,
  },
  {
    id: 55,
    title: 'Memory Leak in Inventory Cache',
    problem: 'Inventory service cache grows unbounded due to missing TTL configuration.',
    symptoms: [
      'Gradually increasing memory usage',
      'OOMKilled pod restarts',
      'Stale inventory data served to customers',
    ],
    resolution: [
      'Configure cache TTL to 300 seconds',
      'Implement cache size limits (maxEntries: 10000)',
      'Add memory alerts at 80% threshold',
      'Schedule periodic cache flush',
    ],
    services: ['inventory-svc'],
    severity: 'medium',
    lastOccurrence: '2026-02-10',
    frequency: 1,
  },
  {
    id: 63,
    title: 'TLS Certificate Expiration',
    problem: 'Service-to-service mTLS certificates expire causing connection failures.',
    symptoms: [
      'SSL handshake failures in logs',
      'Inter-service communication failures',
      'Certificate expired error messages',
    ],
    resolution: [
      'Renew certificates using cert-manager',
      'Set up certificate rotation automation',
      'Add certificate expiry monitoring with 30-day alerts',
    ],
    services: ['gateway-proxy', 'auth-svc'],
    severity: 'high',
    lastOccurrence: '2026-01-05',
    frequency: 1,
  },
];
