import { IconAlertOctagon } from '@tabler/icons-react';
import { StubPage } from '@/features/_StubPage';

export default function IncidentsStub() {
  return (
    <StubPage
      title="Incidents"
      description="War-time operations center. Ingests from ITSM, ranks by REAP reasoning, and routes you straight to the affected device."
      icon={<IconAlertOctagon size={48} />}
    />
  );
}
