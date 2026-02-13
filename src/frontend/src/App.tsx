import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import AppHeader from './components/layout/AppHeader';
import AppShell from './components/layout/AppShell';
import ProfileSetupModal from './components/auth/ProfileSetupModal';
import ApprovalRequiredBanner from './components/auth/ApprovalRequiredBanner';
import LandingPage from './pages/LandingPage';
import IdeasBoardPage from './pages/IdeasBoardPage';
import IdeaDetailPage from './pages/IdeaDetailPage';
import CreateIdeaPage from './pages/CreateIdeaPage';
import AdminApprovalsPage from './pages/AdminApprovalsPage';
import MembersDirectoryPage from './pages/MembersDirectoryPage';
import MemberProfilePage from './pages/MemberProfilePage';

function Layout() {
  return (
    <AppShell>
      <AppHeader />
      <ApprovalRequiredBanner />
      <Outlet />
      <ProfileSetupModal />
    </AppShell>
  );
}

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

const ideasRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/ideas',
  component: IdeasBoardPage,
});

const ideaDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/ideas/$ideaId',
  component: IdeaDetailPage,
});

const createIdeaRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/ideas/new',
  component: CreateIdeaPage,
});

const adminApprovalsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/approvals',
  component: AdminApprovalsPage,
});

const membersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/members',
  component: MembersDirectoryPage,
});

const memberProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/members/$principal',
  component: MemberProfilePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  ideasRoute,
  ideaDetailRoute,
  createIdeaRoute,
  adminApprovalsRoute,
  membersRoute,
  memberProfileRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
