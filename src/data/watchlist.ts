export type WatchlistItem = {
  id: string;
  title: string;
  siteId: string;
  meta: string;
  trend: 'worsening' | 'stable' | 'improving';
};

export const WATCHLIST: WatchlistItem[] = [
  { id: 'wl-1', title: 'CR3.LAX1 · CPU trending up',       siteId: 'lax', meta: '73% for 6 of last 8 polls · was stable', trend: 'worsening' },
  { id: 'wl-2', title: 'SW-DAL-12 · CRC errors rising',    siteId: 'dal', meta: '0.02% → 0.4% over 3 days',               trend: 'worsening' },
  { id: 'wl-3', title: 'BGP to AS65001 · flapping',        siteId: 'sfo', meta: '4 flaps in 72h · cadence accelerating',  trend: 'worsening' },
  { id: 'wl-4', title: 'SW-CHI-AGG · CPU baseline shift',  siteId: 'chi', meta: 'Avg up 22% week-over-week',              trend: 'worsening' },
];
