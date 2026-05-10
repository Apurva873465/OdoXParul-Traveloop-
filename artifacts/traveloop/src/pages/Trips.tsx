import { useListTrips } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Map, Calendar, MoreVertical, Edit, Trash2 } from "lucide-react";
import { format } from "date-fns";

export function Trips() {
  const { data: trips, isLoading } = useListTrips();

  if (isLoading) {
    return <div className="p-8">Loading trips...</div>;
  }

  const upcoming = trips?.filter(t => t.status === "upcoming") || [];
  const ongoing = trips?.filter(t => t.status === "ongoing") || [];
  const completed = trips?.filter(t => t.status === "completed") || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif font-bold">My Trips</h1>
          <p className="text-muted-foreground">Manage and track all your travel plans.</p>
        </div>
        <Button asChild>
          <Link href="/trips/new">
            <Plus className="mr-2 h-4 w-4" />
            Plan New Trip
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="ongoing">Ongoing ({ongoing.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completed.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="upcoming" className="mt-6">
          <TripGrid trips={upcoming} />
        </TabsContent>
        <TabsContent value="ongoing" className="mt-6">
          <TripGrid trips={ongoing} />
        </TabsContent>
        <TabsContent value="completed" className="mt-6">
          <TripGrid trips={completed} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TripGrid({ trips }: { trips: any[] }) {
  if (trips.length === 0) {
    return (
      <div className="text-center py-12 bg-card rounded-lg border border-dashed">
        <Map className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-medium text-foreground">No trips found</h3>
        <p className="text-muted-foreground mt-1">Ready for your next adventure?</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {trips.map(trip => (
        <Card key={trip.id} className="overflow-hidden hover-elevate">
          {trip.coverPhoto ? (
            <div className="h-48 bg-muted w-full overflow-hidden">
              <img src={trip.coverPhoto} alt={trip.name} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="h-48 bg-primary/10 w-full flex items-center justify-center">
              <Map className="h-12 w-12 text-primary/30" />
            </div>
          )}
          <CardContent className="p-5">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold line-clamp-1">
                  <Link href={`/trips/${trip.id}`} className="hover:underline">{trip.name}</Link>
                </h3>
                <div className="flex items-center text-sm text-muted-foreground mt-1">
                  <Calendar className="mr-1 h-3 w-3" />
                  {format(new Date(trip.startDate), 'MMM d, yyyy')} - {format(new Date(trip.endDate), 'MMM d, yyyy')}
                </div>
              </div>
              <Button variant="ghost" size="icon" className="-mt-1 -mr-2">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </div>
            {trip.description && (
              <p className="text-sm mt-3 line-clamp-2 text-muted-foreground">{trip.description}</p>
            )}
            <div className="mt-4 flex gap-2">
              <Button variant="outline" size="sm" asChild className="flex-1">
                <Link href={`/trips/${trip.id}`}>View Itinerary</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
