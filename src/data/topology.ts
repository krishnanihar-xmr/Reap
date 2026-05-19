export type Link = {
  from: string; // site id
  to: string;
  status: 'healthy' | 'failed';
};

export const LINKS: Link[] = [
  { from: 'sfo', to: 'lax', status: 'healthy' },
  { from: 'sfo', to: 'chi', status: 'healthy' },
  { from: 'lax', to: 'dal', status: 'healthy' },
  { from: 'chi', to: 'dal', status: 'healthy' },
  { from: 'chi', to: 'nyc', status: 'healthy' },
  { from: 'dal', to: 'nyc', status: 'healthy' },
  { from: 'nyc', to: 'mia', status: 'healthy' },
  { from: 'dal', to: 'mia', status: 'healthy' },
  { from: 'nyc', to: 'lon', status: 'healthy' },
  { from: 'lon', to: 'fra', status: 'healthy' },
  { from: 'fra', to: 'sin', status: 'healthy' },
  { from: 'sin', to: 'tyo', status: 'healthy' },
  { from: 'tyo', to: 'sfo', status: 'healthy' },
];
