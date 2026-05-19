import { IconSettings } from '@tabler/icons-react';
import { StubPage } from '@/features/_StubPage';

export default function AdminStub() {
  return (
    <StubPage
      title="Admin"
      description="User management, integrations, audit logs, and tenant configuration."
      icon={<IconSettings size={48} />}
    />
  );
}
