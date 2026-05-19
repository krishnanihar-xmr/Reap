import { IconListCheck } from '@tabler/icons-react';
import { StubPage } from '@/features/_StubPage';

export default function RunbooksStub() {
  return (
    <StubPage
      title="Runbooks"
      description="Diagnostic and remediation runbooks authored in natural language, executed across every vendor."
      icon={<IconListCheck size={48} />}
    />
  );
}
