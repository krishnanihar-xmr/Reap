import { IconNetwork } from '@tabler/icons-react';
import { StubPage } from '@/features/_StubPage';

export default function TopologyStub() {
  return (
    <StubPage
      title="Topology"
      description="Live, interactive, chat-driven map of the network. Every node is expandable."
      icon={<IconNetwork size={48} />}
    />
  );
}
