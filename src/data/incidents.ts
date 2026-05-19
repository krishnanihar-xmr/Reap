export type Priority = 'P1' | 'P2' | 'P3' | 'P4';

export type Incident = {
  id: string;        // e.g. "INC-4521"
  title: string;
  device: string;
  siteId: string;
  priority: Priority;
  ageMinutes: number;
  owner?: string;
  unread?: boolean;
  meta?: string;     // e.g. "12,000 users" or "in progress"
};

export const INCIDENTS: Incident[] = [
  { id: 'INC-4521', title: 'BGP session down',         device: 'CR1.LAX',      siteId: 'lax', priority: 'P1', ageMinutes: 4,    owner: 'NK',     unread: true,  meta: '12,000 users' },
  { id: 'INC-4498', title: 'Port flap on Gi1/0/24',    device: 'SW-DAL-12',    siteId: 'dal', priority: 'P2', ageMinutes: 120,  owner: 'NK',     meta: 'in progress' },
  { id: 'INC-4502', title: 'OSPF adjacency flapping',  device: 'RTR-CHI-2',    siteId: 'chi', priority: 'P3', ageMinutes: 240,  meta: 'unassigned' },
  { id: 'INC-4495', title: 'High CRC error rate',      device: 'SW-MIA-8 Gi0/1', siteId: 'mia', priority: 'P3', ageMinutes: 360, owner: 'Maya R.' },
  { id: 'INC-4472', title: 'Client drops · AP-HQ-7',   device: 'AP-HQ-7',      siteId: 'nyc', priority: 'P3', ageMinutes: 1440, owner: 'NK',     meta: 'waiting on hardware' },
  { id: 'INC-4485', title: 'Interface counter rollover', device: 'SW-NYC-AGG-1', siteId: 'nyc', priority: 'P4', ageMinutes: 480 },
  { id: 'INC-4482', title: 'NTP drift > 50ms',         device: 'RTR-DAL-EDGE-2', siteId: 'dal', priority: 'P4', ageMinutes: 600 },
  { id: 'INC-4478', title: 'Logging buffer near full', device: 'SW-CHI-AGG-02', siteId: 'chi', priority: 'P4', ageMinutes: 720 },
];

export function relativeTime(minutes: number): string {
  if (minutes < 60)      return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / (60 * 24))}d ago`;
}
