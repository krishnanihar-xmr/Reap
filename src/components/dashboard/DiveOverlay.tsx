import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneStore } from '@/state/scene-store';
import { useIncidents } from '@/state/incidents-store';

/**
 * A brief vignette flash during the dashboard drill transition. Watches for
 * drillLevel changes and replays a radial-edge gradient (peak ~35% opacity)
 * that coincides with the camera dive. The color is incident-aware — crimson
 * if the focused site has an open incident, calm meridian otherwise.
 *
 * Sits over the canvas at z-30 (above scene, below TopBar/Banner) with
 * mix-blend-screen so it tints without obscuring legibility.
 */
export function DiveOverlay() {
  const drillLevel = useSceneStore((s) => s.drillLevel);
  const focusedId = useSceneStore((s) => s.focusedSiteId);
  const incidents = useIncidents();

  const isIncident =
    !!focusedId && incidents.some((i) => i.siteId === focusedId);
  const color = isIncident ? 'hsl(339, 100%, 52%)' : 'hsl(195, 65%, 58%)';

  // `tick` increments on each drill-level change so the motion.div remounts
  // and replays its keyframe sequence. The very first render is `tick=0`,
  // where we render no flash (otherwise the page-load itself would flash).
  const [tick, setTick] = useState(0);
  const [diving, setDiving] = useState(true);
  const prev = useRef(drillLevel);

  useEffect(() => {
    if (drillLevel !== prev.current) {
      setDiving(drillLevel === 'site');
      setTick((t) => t + 1);
      prev.current = drillLevel;
    }
  }, [drillLevel]);

  const animate =
    tick === 0
      ? { opacity: 0 }
      : { opacity: [0, diving ? 0.38 : 0.2, 0] };

  return (
    <motion.div
      key={tick}
      initial={{ opacity: 0 }}
      animate={animate}
      transition={{
        duration: diving ? 0.7 : 0.45,
        times: [0, 0.35, 1],
        ease: 'easeOut',
      }}
      style={{
        background: `radial-gradient(ellipse at center, transparent 32%, ${color} 100%)`,
      }}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 mix-blend-screen"
    />
  );
}
