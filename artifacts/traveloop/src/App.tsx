import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import NotFound from "@/pages/not-found";
import { Login } from "@/pages/Login";
import { Register } from "@/pages/Register";
import { Dashboard } from "@/pages/Dashboard";
import { Trips } from "@/pages/Trips";
import { TripNew } from "@/pages/TripNew";
import { TripDetail } from "@/pages/TripDetail";
import { TripEdit } from "@/pages/TripEdit";
import { TripBuilder } from "@/pages/TripBuilder";
import { TripBudget } from "@/pages/TripBudget";
import { TripPacking } from "@/pages/TripPacking";
import { TripNotes } from "@/pages/TripNotes";
import { AiGenerator } from "@/pages/AiGenerator";
import { AiChat } from "@/pages/AiChat";
import { Cities } from "@/pages/Cities";
import { Activities } from "@/pages/Activities";
import { PublicTrip } from "@/pages/PublicTrip";
import { Profile } from "@/pages/Profile";
import { Admin } from "@/pages/Admin";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = import.meta.env.BASE_URL.replace(/\/$/, "") + "/";
    return null;
  }

  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function PublicRoute({ component: Component }: { component: React.ComponentType }) {
  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Auth routes */}
      <Route path="/" component={Login} />
      <Route path="/register" component={Register} />

      {/* Public share route — no layout */}
      <Route path="/public/:shareToken">
        {(params) => <PublicRoute component={() => <PublicTrip />} />}
      </Route>

      {/* Protected routes */}
      <Route path="/dashboard">{() => <ProtectedRoute component={Dashboard} />}</Route>
      <Route path="/trips/new">{() => <ProtectedRoute component={TripNew} />}</Route>
      <Route path="/trips/:id/edit">{() => <ProtectedRoute component={TripEdit} />}</Route>
      <Route path="/trips/:id/builder">{() => <ProtectedRoute component={TripBuilder} />}</Route>
      <Route path="/trips/:id/budget">{() => <ProtectedRoute component={TripBudget} />}</Route>
      <Route path="/trips/:id/packing">{() => <ProtectedRoute component={TripPacking} />}</Route>
      <Route path="/trips/:id/notes">{() => <ProtectedRoute component={TripNotes} />}</Route>
      <Route path="/trips/:id">{() => <ProtectedRoute component={TripDetail} />}</Route>
      <Route path="/trips">{() => <ProtectedRoute component={Trips} />}</Route>
      <Route path="/ai/generator">{() => <ProtectedRoute component={AiGenerator} />}</Route>
      <Route path="/ai/chat">{() => <ProtectedRoute component={AiChat} />}</Route>
      <Route path="/cities">{() => <ProtectedRoute component={Cities} />}</Route>
      <Route path="/activities">{() => <ProtectedRoute component={Activities} />}</Route>
      <Route path="/profile">{() => <ProtectedRoute component={Profile} />}</Route>
      <Route path="/admin">{() => <ProtectedRoute component={Admin} />}</Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
