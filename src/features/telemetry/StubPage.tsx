import { IconChartLine } from '@tabler/icons-react';
import { StubPage } from '@/features/_StubPage';

export default function TelemetryStub() {
  return (
    <StubPage
      title="Telemetry"
      description="Network-wide time-series observability across devices, interfaces, and protocols."
      icon={<IconChartLine size={48} />}
    />
  );
}
