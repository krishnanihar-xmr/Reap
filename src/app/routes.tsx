import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppShell } from './AppShell';
import DashboardPage from '@/features/dashboard/DashboardPage';
import IncidentsStub from '@/features/incidents/StubPage';
import WatchlistStub from '@/features/watchlist/StubPage';
import TopologyStub from '@/features/topology/StubPage';
import TelemetryStub from '@/features/telemetry/StubPage';
import RunbooksStub from '@/features/runbooks/StubPage';
import ReportsStub from '@/features/reports/StubPage';
import DiscoveryStub from '@/features/discovery/StubPage';
import AdminStub from '@/features/admin/StubPage';

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/',           element: <DashboardPage /> },
      { path: '/incidents',  element: <IncidentsStub /> },
      { path: '/watchlist',  element: <WatchlistStub /> },
      { path: '/topology',   element: <TopologyStub /> },
      { path: '/telemetry',  element: <TelemetryStub /> },
      { path: '/runbooks',   element: <RunbooksStub /> },
      { path: '/reports',    element: <ReportsStub /> },
      { path: '/discovery',  element: <DiscoveryStub /> },
      { path: '/admin',      element: <AdminStub /> },
    ],
  },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
