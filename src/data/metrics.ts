// ============================================================
// data/metrics.ts — Simulated Metrics Data
// ============================================================
// This file contains FAKE performance metrics for each service.
// In production, these would come from Prometheus/Grafana APIs.
//
// Example real API call:
//    GET https://prometheus.company.com/api/v1/query?query=cpu_usage_percent
// ============================================================

// Import the ServiceMetrics type so TypeScript validates our data.
import { ServiceMetrics } from '../types';

// ============================================================
// Current Metrics Snapshot
// ============================================================
// This array holds the "latest" metrics for each service.
// Think of it like a snapshot taken at 14:02 UTC.

export const serviceMetrics: ServiceMetrics[] = [
  {
    service: 'orders-api',
    cpu: 92,                 // Very high CPU — threads are spinning waiting for DB
    memory: 84,              // High memory usage
    error_rate: 18.5,        // 18.5% of requests failing (very bad)
    latency_p99: 12400,      // 12.4 seconds P99 latency (terrible)
    requests_per_second: 342,
    active_connections: 50,  // Maxed out connection pool
    uptime_hours: 2184,
    health: 'critical',      // Overall status is critical
  },
  {
    service: 'inventory-svc',
    cpu: 61,
    memory: 58,
    error_rate: 4.2,         // Slightly elevated due to upstream failures
    latency_p99: 890,
    requests_per_second: 156,
    active_connections: 23,
    uptime_hours: 2184,
    health: 'degraded',
  },
  {
    service: 'payment-svc',
    cpu: 45,
    memory: 52,
    error_rate: 8.1,         // Above 5% threshold
    latency_p99: 2100,
    requests_per_second: 89,
    active_connections: 12,
    uptime_hours: 2184,
    health: 'degraded',
  },
  {
    service: 'auth-svc',
    cpu: 22,
    memory: 38,
    error_rate: 0.1,
    latency_p99: 45,
    requests_per_second: 520,
    active_connections: 8,
    uptime_hours: 4368,
    health: 'healthy',
  },
  {
    service: 'notification-svc',
    cpu: 15,
    memory: 29,
    error_rate: 0.0,
    latency_p99: 120,
    requests_per_second: 78,
    active_connections: 4,
    uptime_hours: 4368,
    health: 'healthy',
  },
  {
    service: 'gateway-proxy',
    cpu: 38,
    memory: 42,
    error_rate: 3.2,
    latency_p99: 1800,
    requests_per_second: 1240,
    active_connections: 34,
    uptime_hours: 4368,
    health: 'degraded',
  },
];

// ============================================================
// Time-Series Data for Charts
// ============================================================
// These arrays simulate metrics collected every minute for 30 minutes.
// We use them to draw trend charts on the Dashboard and Metrics tabs.
//
// Array.from({ length: 30 }, ...) creates an array with 30 items.
// For each minute, we calculate a value that rises after the incident starts.

export const errorRateTimeSeries = Array.from({ length: 30 }, (_, i) => ({
  minute: i,                  // Minute index (0-29)
  label: `${13}:${(33 + i).toString().padStart(2, '0')}`, // Display label like "13:33"
  orders: i < 15
    ? 1 + Math.random() * 2   // Before incident: low error rate
    : 1 + Math.random() * 2 + (i - 15) * 1.2 + Math.random() * 3, // After incident: climbs
  inventory: i < 18
    ? 0.5 + Math.random()
    : 0.5 + Math.random() + (i - 18) * 0.3,
  payment: i < 20
    ? 0.2 + Math.random() * 0.5
    : 0.2 + Math.random() * 0.5 + (i - 20) * 0.8,
}));

export const cpuTimeSeries = Array.from({ length: 30 }, (_, i) => ({
  minute: i,
  label: `${13}:${(33 + i).toString().padStart(2, '0')}`,
  orders: i < 15
    ? 35 + Math.random() * 10
    : 35 + (i - 15) * 3.8 + Math.random() * 5,
  inventory: 30 + Math.random() * 15 + (i > 20 ? (i - 20) * 2 : 0),
  payment: 25 + Math.random() * 10,
}));

export const latencyTimeSeries = Array.from({ length: 30 }, (_, i) => ({
  minute: i,
  label: `${13}:${(33 + i).toString().padStart(2, '0')}`,
  orders: i < 15
    ? 120 + Math.random() * 50
    : 120 + (i - 15) * 800 + Math.random() * 200,
  inventory: 80 + Math.random() * 40 + (i > 18 ? (i - 18) * 60 : 0),
  payment: 200 + Math.random() * 100 + (i > 20 ? (i - 20) * 180 : 0),
}));
