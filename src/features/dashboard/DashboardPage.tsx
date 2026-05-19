import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { useAppStore, type DemoState } from '@/state/app-store';
import { useSceneStore } from '@/state/scene-store';
import { OperationsView } from './OperationsView';
import { AnalyticsView } from './AnalyticsView';
import { DemoPanel } from '@/components/dashboard/DemoPanel';

export default function DashboardPage() {
  const view = useAppStore((s) => s.view);
  const demoState = useAppStore((s) => s.demoState);
  const clearFocus = useSceneStore((s) => s.clearFocus);
  const focusSite = useSceneStore((s) => s.focusSite);
  const prevDemoState = useRef<DemoState>(demoState);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') clearFocus(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [clearFocus]);

  // Auto-focus LAX whenever we transition INTO p1-active. The card + banner +
  // camera zoom land together, telling one story. We only refocus on the
  // transition edge so the user can still un-focus during the same session.
  useEffect(() => {
    if (demoState === 'p1-active' && prevDemoState.current !== 'p1-active') {
      focusSite('lax');
    }
    prevDemoState.current = demoState;
  }, [demoState, focusSite]);

  return (
    <div className="relative h-[calc(100vh-6.25rem)] w-full overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        {view === 'operations' ? (
          <motion.div
            key="ops"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            <OperationsView />
          </motion.div>
        ) : (
          <motion.div
            key="analytics"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            <AnalyticsView />
          </motion.div>
        )}
      </AnimatePresence>
      <DemoPanel />
    </div>
  );
}
