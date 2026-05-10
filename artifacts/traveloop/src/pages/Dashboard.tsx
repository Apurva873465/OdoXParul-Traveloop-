import { useGetDashboardStats } from "@workspace/api-client-react";
import { Map, Plane, CheckCircle, MapPin, Plus } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";

export function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading) {
    return <div className="animate-pulse space-y-4">
      <div className="h-8 bg-muted rounded w-1/4"></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-muted rounded"></div>)}
      </div>
    </div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your travel plans.</p>
        </div>
        <Button asChild size="lg" className="shadow-sm">
          <Link href="/trips/new">
            <Plus className="mr-2 h-5 w-5" />
            Plan New Trip
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Trips</CardTitle>
            <Map className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalTrips || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming Trips</CardTitle>
            <Plane className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.upcomingTrips || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed Trips</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.completedTrips || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Destinations</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalDestinations || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-serif font-semibold tracking-tight">Recent Trips</h2>
          <Button variant="ghost" asChild>
            <Link href="/trips">View all</Link>
          </Button>
        </div>

        {stats?.recentTrips && stats.recentTrips.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stats.recentTrips.map(trip => (
              <Link key={trip.id} href={`/trips/${trip.id}`}>
                <Card className="hover-elevate cursor-pointer h-full transition-all group overflow-hidden border-border/50">
                  {trip.coverPhoto ? (
                    <div className="h-40 w-full overflow-hidden">
                      <img src={trip.coverPhoto} alt={trip.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  ) : (
                    <div className="h-40 w-full bg-primary/10 flex items-center justify-center">
                      <Map className="h-10 w-10 text-primary/40" />
                    </div>
                  )}
                  <CardContent className="p-5">
                    <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">{trip.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {format(new Date(trip.startDate), 'MMM d')} - {format(new Date(trip.endDate), 'MMM d, yyyy')}
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground uppercase tracking-wider">
                        {trip.status}
                      </span>
                      {trip.totalBudget && (
                        <span className="text-sm font-medium text-muted-foreground">
                          ${trip.totalBudget.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="bg-muted/30 border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Map className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium text-foreground">No trips yet</h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm text-center mb-6">
                Start planning your first adventure. Create a custom itinerary or use our AI to generate one for you.
              </p>
              <div className="flex gap-4">
                <Button asChild>
                  <Link href="/trips/new">Plan Manually</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/ai/generator">
                    <Sparkles className="mr-2 h-4 w-4" />
                    AI Generator
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
import { Sparkles } from "lucide-react";