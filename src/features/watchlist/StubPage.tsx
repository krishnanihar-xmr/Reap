import { IconEye } from '@tabler/icons-react';
import { StubPage } from '@/features/_StubPage';

export default function WatchlistStub() {
  return (
    <StubPage
      title="Watchlist"
      description="Proactive signal layer. Items here have no ticket — REAP is tracking them before they become incidents."
      icon={<IconEye size={48} />}
    />
  );
}
