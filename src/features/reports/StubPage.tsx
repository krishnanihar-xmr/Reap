import { IconReportAnalytics } from '@tabler/icons-react';
import { StubPage } from '@/features/_StubPage';

export default function ReportsStub() {
  return (
    <StubPage
      title="Reports"
      description="Post-mortems, shift handoffs, site analyses, and operational summaries — generated and scheduled."
      icon={<IconReportAnalytics size={48} />}
    />
  );
}
