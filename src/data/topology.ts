export type LinkProtocol = 'gnmi' | 'snmp';

export type Link = {
  from: string; // site id
  to: string;
  status: 'healthy' | 'failed';
  protocol: LinkProtocol;
};

// Modern paths (transcon backbone + Atlantic + Pacific) are gNMI streaming;
// regional and slower-rotation paths fall back to SNMP polling. Mix mirrors
// what a real multi-vendor fleet looks like.
export const LINKS: Link[] = [
  { from: 'sfo', to: 'lax', status: 'healthy', protocol: 'gnmi' },
  { from: 'sfo', to: 'chi', status: 'healthy', protocol: 'gnmi' },
  { from: 'lax', to: 'dal', status: 'healthy', protocol: 'snmp' },
  { from: 'chi', to: 'dal', status: 'healthy', protocol: 'gnmi' },
  { from: 'chi', to: 'nyc', status: 'healthy', protocol: 'gnmi' },
  { from: 'dal', to: 'nyc', status: 'healthy', protocol: 'snmp' },
  { from: 'nyc', to: 'mia', status: 'healthy', protocol: 'snmp' },
  { from: 'dal', to: 'mia', status: 'healthy', protocol: 'snmp' },
  { from: 'nyc', to: 'lon', status: 'healthy', protocol: 'gnmi' },
  { from: 'lon', to: 'fra', status: 'healthy', protocol: 'gnmi' },
  { from: 'fra', to: 'sin', status: 'healthy', protocol: 'snmp' },
  { from: 'sin', to: 'tyo', status: 'healthy', protocol: 'gnmi' },
  { from: 'tyo', to: 'sfo', status: 'healthy', protocol: 'gnmi' },
];
