import { motion } from 'framer-motion';

/**
 * Atmospheric overlays that sit between the 3D canvas and the operational UI.
 * Two layers stacked at very low opacity:
 *   - Dot grid: phosphor-style sensor display texture
 *   - Radar sweep: a 1px-wide soft band traveling across the scene every few seconds
 *
 * Both are pointer-events-none and z-low so they never interfere with clicks
 * on sites or UI elements.
 */
export function SceneOverlays() {
  return (
    <>
      {/* Dot grid — like CRT phosphor or a sensor matrix */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(136, 195, 221, 0.06) 1px, transparent 0)',
          backgroundSize: '22px 22px',
          maskImage:
            'radial-gradient(ellipse at center, black 50%, transparent 95%)',
          WebkitMaskImage:
            'radial-gradient(ellipse at center, black 50%, transparent 95%)',
        }}
      />

      {/* Radar sweep — long soft vertical band drifting east */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
      >
        <motion.div
          className="absolute -top-4 h-[calc(100%+2rem)] w-44"
          style={{
            background:
              'linear-gradient(to right, transparent 0%, rgba(136, 195, 221, 0.05) 35%, rgba(136, 195, 221, 0.09) 50%, rgba(136, 195, 221, 0.05) 65%, transparent 100%)',
            filter: 'blur(2px)',
          }}
          animate={{ x: ['-12rem', 'calc(100vw + 12rem)'] }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: 'linear',
            repeatDelay: 2.5,
          }}
        />
      </div>
    </>
  );
}
