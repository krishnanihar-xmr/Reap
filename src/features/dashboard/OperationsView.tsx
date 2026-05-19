import { SceneRoot } from '@/scene/SceneRoot';
import { AskReapBar } from '@/components/dashboard/AskReap/AskReapBar';
import { MapControls } from '@/components/dashboard/MapControls';
import { MapLegend } from '@/components/dashboard/MapLegend';
import { ActivityRail } from '@/components/dashboard/ActivityRail';
import { SceneOverlays } from '@/components/dashboard/SceneOverlays';
import { TimeScrubber } from '@/components/dashboard/TimeScrubber';
import { DiveOverlay } from '@/components/dashboard/DiveOverlay';

export function OperationsView() {
  return (
    <>
      <div className="absolute inset-0">
        <SceneRoot />
      </div>
      <SceneOverlays />
      <MapControls />
      <ActivityRail />
      <MapLegend />
      <TimeScrubber />
      <AskReapBar />
      <DiveOverlay />
    </>
  );
}
