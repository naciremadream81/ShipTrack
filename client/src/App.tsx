import { Switch, Route } from "wouter";
import { Suspense, lazy } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";
import AppErrorFallback from "@/components/AppErrorFallback";
import LoadingSpinner from "@/components/ui/loading-spinner";

// Lazy load components for better performance
const Dashboard = lazy(() => import("@/pages/dashboard"));
const Permits = lazy(() => import("@/pages/permits"));
const NotFound = lazy(() => import("@/pages/not-found"));

// Loading component for route transitions
function RouteLoading() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <LoadingSpinner size="lg" />
    </div>
  );
}

function Router() {
  return (
    <ErrorBoundary fallback={<NotFound />}>
      <Switch>
        <Route path="/">
          <Suspense fallback={<RouteLoading />}>
            <Dashboard />
          </Suspense>
        </Route>
        <Route path="/permits">
          <Suspense fallback={<RouteLoading />}>
            <Permits />
          </Suspense>
        </Route>
        <Route>
          <Suspense fallback={<RouteLoading />}>
            <NotFound />
          </Suspense>
        </Route>
      </Switch>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <ErrorBoundary fallback={<AppErrorFallback />}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
