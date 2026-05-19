// Mock per-site device inventory for the Topology page's "expand neighbors"
// experience and the dashboard's drill-in. Real REAP discovers these via
// CDP/LLDP crawl; here they're a fixed list keyed by site so the demo is
// deterministic.

import { hashSeed } from '@/lib/traffic';

export type DeviceRole = 'core' | 'distribution' | 'access' | 'firewall' | 'edge';
export type DeviceVendor = 'Cisco' | 'Juniper' | 'Arista' | 'Aruba';

export type Device = {
  hostname: string;
  role: DeviceRole;
  vendor: DeviceVendor;
  ip: string;
  /** Software version. Vendor-specific format. */
  version: string;
  /** Approx device uptime (e.g. '142d 7h'). */
  uptime: string;
  /** Human-friendly relative time, e.g. '6h ago' / 'never'. */
  lastConfigChange: string;
};

const ROLE_SEQ: DeviceRole[] = ['core', 'core', 'distribution', 'distribution', 'access', 'access', 'firewall', 'edge'];
const VENDOR_SEQ: DeviceVendor[] = ['Cisco', 'Juniper', 'Arista', 'Aruba', 'Cisco', 'Juniper'];

// Plausible per-vendor versions — close enough to real strings that an
// engineer reading hover info doesn't have a "wait, that's not a thing" moment.
const VERSIONS: Record<DeviceVendor, string[]> = {
  Cisco:   ['IOS-XE 17.9.4a', 'IOS-XE 17.12.2', 'NX-OS 10.3(2)'],
  Juniper: ['JunOS 22.4R2-S1', 'JunOS 23.2R1.13', 'JunOS 21.4R3'],
  Arista:  ['EOS 4.30.2F', 'EOS 4.31.1F', 'EOS 4.29.4M'],
  Aruba:   ['ArubaOS-CX 10.11.1010', 'ArubaOS 8.11.1.0'],
};

const CONFIG_AGES = ['38m ago', '6h ago', '2d ago', '5d ago', '11d ago', 'never'];

function makeDevices(siteId: string, count: number): Device[] {
  return Array.from({ length: count }, (_, i) => {
    const role = ROLE_SEQ[i % ROLE_SEQ.length];
    const vendor = VENDOR_SEQ[i % VENDOR_SEQ.length];
    const tag = role === 'core' ? 'cr' : role === 'distribution' ? 'ds' : role === 'access' ? 'as' : role === 'firewall' ? 'fw' : 'edge';
    const hostname = `${tag}${Math.floor(i / 2) + 1}.${siteId}1`;
    // Deterministic per-host extras derived from the hostname hash.
    const seed = hashSeed(hostname);
    const vlist = VERSIONS[vendor];
    const version = vlist[Math.floor(seed * vlist.length) % vlist.length];
    const days = Math.floor(seed * 220) + 5;
    const hours = Math.floor((seed * 7919) % 24);
    const uptime = `${days}d ${hours}h`;
    const lastConfigChange = CONFIG_AGES[Math.floor(seed * CONFIG_AGES.length) % CONFIG_AGES.length];
    return {
      hostname,
      role,
      vendor,
      ip: `10.${siteId.charCodeAt(0) - 96 + 1}.${i + 1}.1`,
      version,
      uptime,
      lastConfigChange,
    };
  });
}

export const DEVICES_BY_SITE: Record<string, Device[]> = {
  sfo: makeDevices('sfo', 6),
  lax: makeDevices('lax', 8),
  dal: makeDevices('dal', 5),
  chi: makeDevices('chi', 7),
  nyc: makeDevices('nyc', 7),
  mia: makeDevices('mia', 4),
  lon: makeDevices('lon', 5),
  fra: makeDevices('fra', 5),
  sin: makeDevices('sin', 4),
  tyo: makeDevices('tyo', 5),
};
