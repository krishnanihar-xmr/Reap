import { IconRadar2 } from '@tabler/icons-react';
import { StubPage } from '@/features/_StubPage';

export default function DiscoveryStub() {
  return (
    <StubPage
      title="Discovery"
      description="Foundation for everything else. Connector VMs, credentials, and the device inventory."
      icon={<IconRadar2 size={48} />}
    />
  );
}
