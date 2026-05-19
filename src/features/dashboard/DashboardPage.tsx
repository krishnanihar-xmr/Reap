import { AskReapBar } from '@/components/dashboard/AskReap/AskReapBar';
import { QueuePill } from '@/components/dashboard/QueuePill';
import { MapControls } from '@/components/dashboard/MapControls';
import { MapLegend } from '@/components/dashboard/MapLegend';

export default function DashboardPage() {
  return (
    <div className="relative h-[calc(100vh-6.25rem)] w-full overflow-hidden bg-background-subtle">
      {/* Scene mount point — Task 9 fills this in */}
      <div className="absolute inset-0" />
      <MapControls />
      <QueuePill />
      <MapLegend />
      <AskReapBar />
    </div>
  );
}
