import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { Layout } from '@/components/layout';
import Landing from '@/pages/landing';
import Dashboard from '@/pages/dashboard';
import Essays from '@/pages/essays';
import EssayEditor from '@/pages/essay-editor';
import Counselor from '@/pages/counselor';
import Caseworker from '@/pages/caseworker';
import Profile from '@/pages/profile';

const queryClient = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } });

function WorkspaceRoutes() {
  return (
    <Layout>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/overview" component={Dashboard} />
          <Route path="/essays" component={Essays} />
          <Route path="/essays/:id" component={EssayEditor} />
          <Route path="/counselor" component={Counselor} />
          <Route path="/caseworker" component={Caseworker} />
          <Route path="/profile" component={Profile} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route component={WorkspaceRoutes} />
    </Switch>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
