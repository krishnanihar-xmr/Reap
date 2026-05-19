export type Runbook = { id: string; name: string; issueType: string; lastRun: string; successRate: number };

export const RUNBOOKS: Runbook[] = [
  { id: 'rb-bgp',   name: 'BGP Session Recovery',   issueType: 'L3 routing',   lastRun: '3h ago', successRate: 0.92 },
  { id: 'rb-flap',  name: 'Link Flap Diagnostic',   issueType: 'L1/L2',        lastRun: '12h ago', successRate: 0.88 },
  { id: 'rb-cpu',   name: 'High CPU Triage',        issueType: 'Device',       lastRun: '1d ago',  successRate: 0.76 },
];
