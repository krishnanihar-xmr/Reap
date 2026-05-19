import { SceneRoot } from '@/scene/SceneRoot';
import { AskReapBar } from '@/components/dashboard/AskReap/AskReapBar';
import { QueuePill } from '@/components/dashboard/QueuePill';
import { MapControls } from '@/components/dashboard/MapControls';
import { MapLegend } from '@/components/dashboard/MapLegend';
import { SitePopover } from '@/components/dashboard/popovers/SitePopover';

export function OperationsView() {
  return (
    <>
      <div className="absolute inset-0">
        <SceneRoot />
      </div>
      <MapControls />
      <QueuePill />
      <MapLegend />
      <SitePopover />
      <AskReapBar />
    </>
  );
}
