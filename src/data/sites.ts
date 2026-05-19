export type SiteHealth = 'healthy' | 'watch' | 'incident';

export type Site = {
  id: string;
  name: string;       // 3-letter code
  city: string;
  lat: number;
  lon: number;
  devices: number;
  up: number;
  degraded: number;
  health: SiteHealth;
  watching: number;
  lastEvent: string;
};

export const SITES: Site[] = [
  { id: 'sfo', name: 'SFO', city: 'San Francisco', lat: 37.7749,  lon: -122.4194, devices: 42, up: 42, degraded: 0, health: 'healthy', watching: 0, lastEvent: '4 days ago' },
  { id: 'lax', name: 'LAX', city: 'Los Angeles',   lat: 34.0522,  lon: -118.2437, devices: 58, up: 58, degraded: 0, health: 'healthy', watching: 0, lastEvent: '6 days ago' },
  { id: 'dal', name: 'DAL', city: 'Dallas',        lat: 32.7767,  lon:  -96.7970, devices: 31, up: 30, degraded: 1, health: 'healthy', watching: 0, lastEvent: '8h ago' },
  { id: 'chi', name: 'CHI', city: 'Chicago',       lat: 41.8781,  lon:  -87.6298, devices: 71, up: 70, degraded: 1, health: 'watch',   watching: 1, lastEvent: 'CPU trending (8h)' },
  { id: 'nyc', name: 'NYC', city: 'New York',      lat: 40.7128,  lon:  -74.0060, devices: 64, up: 64, degraded: 0, health: 'healthy', watching: 0, lastEvent: '2 days ago' },
  { id: 'mia', name: 'MIA', city: 'Miami',         lat: 25.7617,  lon:  -80.1918, devices: 18, up: 18, degraded: 0, health: 'healthy', watching: 0, lastEvent: '12 days ago' },
  { id: 'lon', name: 'LON', city: 'London',        lat: 51.5074,  lon:   -0.1278, devices: 38, up: 38, degraded: 0, health: 'healthy', watching: 0, lastEvent: '3 days ago' },
  { id: 'fra', name: 'FRA', city: 'Frankfurt',     lat: 50.1109,  lon:    8.6821, devices: 26, up: 26, degraded: 0, health: 'healthy', watching: 0, lastEvent: '5 days ago' },
  { id: 'sin', name: 'SIN', city: 'Singapore',     lat:  1.3521,  lon:  103.8198, devices: 22, up: 22, degraded: 0, health: 'healthy', watching: 0, lastEvent: '9 days ago' },
  { id: 'tyo', name: 'TYO', city: 'Tokyo',         lat: 35.6762,  lon:  139.6503, devices: 31, up: 31, degraded: 0, health: 'healthy', watching: 0, lastEvent: '7 days ago' },
];

export const SITE_BY_ID: Record<string, Site> = Object.fromEntries(
  SITES.map((s) => [s.id, s]),
);
