/* ============================================================
   data/alerts.ts — Alert Configuration
   ============================================================
   This file contains the RECENT ALERTS shown on the Dashboard.
   
   TO UPDATE ALERTS:
   1. Edit this file
   2. Add/remove objects from the recentAlerts array
   3. Save the file
   4. The browser will auto-reload (if npm run dev is running)

   Each alert has:
   - time: when it happened
   - message: what happened
   - severity: how serious (critical, high, medium, low, info)
   ============================================================ */

import { Severity } from '../types';

/* Array of recent alerts shown in the Dashboard */
export const recentAlerts = [
  {
    time: '14:02:15',
    message: 'payment-svc: Customer error rate exceeds 12.4% threshold',
    severity: 'high' as Severity,
  },
  {
    time: '14:02:05',
    message: 'orders-api: Thread pool saturation 198/200',
    severity: 'critical' as Severity,
  },
  {
    time: '14:01:30',
    message: 'orders-api: Connection leak detected in OrderRepository',
    severity: 'critical' as Severity,
  },
  {
    time: '14:01:28',
    message: 'orders-api: Circuit breaker OPEN for database-pool',
    severity: 'critical' as Severity,
  },
  {
    time: '14:01:20',
    message: 'inventory-svc: Timeout from orders-api dependency',
    severity: 'high' as Severity,
  },
  {
    time: '14:01:15',
    message: 'orders-api: Database connection pool exhausted (50/50)',
    severity: 'critical' as Severity,
  },
  {
    time: '14:01:12',
    message: 'orders-api: HikariPool-1 - Connection not available',
    severity: 'critical' as Severity,
  },
  {
    time: '13:55:00',
    message: 'auth-svc: Routine certificate rotation completed',
    severity: 'info' as Severity,
  },
];

/* ============================================================
   ACTIVE INCIDENT CONFIGURATION
   ============================================================
   This controls the "Active Incident" badge in the header.
   
   activeIncident: true  → shows "P1 Active" red badge
   activeIncident: false → shows "All Clear" green badge
   ============================================================ */

export const activeIncident = true;

/* Helper function: returns true if there are critical alerts */
export const hasCriticalAlerts = () => {
  return recentAlerts.some(alert => alert.severity === 'critical');
};
