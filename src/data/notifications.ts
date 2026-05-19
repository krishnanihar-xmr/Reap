export type Notification = {
  id: string;
  title: string;
  meta: string;
  kind: 'p1' | 'p4' | 'watch' | 'ok';
  unread?: boolean;
  siteId?: string;
};

export const NOTIFICATIONS: Notification[] = [
  { id: 'n1', kind: 'p1',    title: 'INC-4521 assigned to you', meta: 'BGP session down on CR1.LAX · 4 min ago', unread: true, siteId: 'lax' },
  { id: 'n2', kind: 'watch', title: 'New watchlist signal',     meta: 'SW-CHI-AGG CPU baseline shift · 12 min ago', unread: true, siteId: 'chi' },
  { id: 'n3', kind: 'ok',    title: 'INC-4501 auto-resolved',   meta: 'Link flap on SW-DAL recovered · 2h ago', siteId: 'dal' },
  { id: 'n4', kind: 'p4',    title: 'INC-4488 closed by Maya R.', meta: 'Hardware replacement complete · yesterday' },
];
