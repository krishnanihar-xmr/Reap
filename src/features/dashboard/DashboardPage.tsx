import { SceneRoot } from '@/scene/SceneRoot';
import { AskReapBar } from '@/components/dashboard/AskReap/AskReapBar';
import { QueuePill } from '@/components/dashboard/QueuePill';
import { MapControls } from '@/components/dashboard/MapControls';
import { MapLegend } from '@/components/dashboard/MapLegend';
import { SitePopover } from '@/components/dashboard/popovers/SitePopover';
import { DemoPanel } from '@/components/dashboard/DemoPanel';

export default function DashboardPage() {
  return (
    <div className="relative h-[calc(100vh-6.25rem)] w-full overflow-hidden">
      <div className="absolute inset-0">
        <SceneRoot />
      </div>
      <MapControls />
      <QueuePill />
      <MapLegend />
      <SitePopover />
      <AskReapBar />
      <DemoPanel />
    </div>
  );
}
