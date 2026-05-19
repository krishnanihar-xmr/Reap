import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { useAppStore } from '@/state/app-store';
import { useSceneStore } from '@/state/scene-store';
import { OperationsView } from './OperationsView';
import { AnalyticsView } from './AnalyticsView';
import { DemoPanel } from '@/components/dashboard/DemoPanel';

export default function DashboardPage() {
  const view = useAppStore((s) => s.view);
  const clearFocus = useSceneStore((s) => s.clearFocus);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') clearFocus(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [clearFocus]);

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
