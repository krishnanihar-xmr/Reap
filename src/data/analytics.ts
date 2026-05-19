export const MTTR_WEEKLY = [
  { week: 'Wk 1', critical: 18, high: 32, medium: 62 },
  { week: 'Wk 2', critical: 16, high: 28, medium: 58 },
  { week: 'Wk 3', critical: 13, high: 24, medium: 55 },
  { week: 'Wk 4', critical: 11, high: 22, medium: 52 },
];

export const VOLUME_WEEKLY = Array.from({ length: 12 }, (_, i) => ({
  week: `W${i + 1}`,
  incidents: [98, 92, 88, 84, 81, 76, 79, 75, 71, 68, 65, 62][i],
}));

export const HIGH_CONFIDENCE_WEEKLY = [
  { week: 'Wk 1', rate: 63 },
  { week: 'Wk 2', rate: 67 },
  { week: 'Wk 3', rate: 69 },
  { week: 'Wk 4', rate: 71 },
];

export const CATEGORY_BREAKDOWN = [
  { name: 'L3 routing',    value: 98, color: '#0F3460' },
  { name: 'L2 switching',  value: 78, color: '#0891B2' },
  { name: 'Hardware',      value: 52, color: '#B45309' },
  { name: 'Config change', value: 41, color: '#15803D' },
  { name: 'External',      value: 28, color: '#A1A1AA' },
  { name: 'Unknown',       value: 15, color: '#D4D4D8' },
];

export type ChronicDevice = { device: string; site: string; category: string; incidents: number; mttrMin: number };

export const CHRONIC: ChronicDevice[] = [
  { device: 'DC1-DIST-04',     site: 'Chicago',       category: 'Hardware',      incidents: 11, mttrMin: 14 },
  { device: 'CR3.LAX1',        site: 'Los Angeles',   category: 'L3 routing',    incidents:  8, mttrMin: 22 },
  { device: 'SW-DAL-12',       site: 'Dallas',        category: 'L2 switching',  incidents:  7, mttrMin:  9 },
  { device: 'AP-CONFROOM-7',   site: 'NYC HQ',        category: 'Wireless',      incidents:  6, mttrMin:  4 },
  { device: 'FW-MIA-CORE',     site: 'Miami',         category: 'Hardware',      incidents:  5, mttrMin: 31 },
  { device: 'CR2.SFO',         site: 'San Francisco', category: 'L3 routing',    incidents:  5, mttrMin: 12 },
  { device: 'SW-CHI-AGG-02',   site: 'Chicago',       category: 'Config drift',  incidents:  4, mttrMin:  7 },
  { device: 'RTR-NYC-EDGE-1',  site: 'NYC HQ',        category: 'L3 routing',    incidents:  4, mttrMin: 16 },
];
