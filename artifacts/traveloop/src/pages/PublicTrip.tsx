import { useParams } from "wouter";
import { useGetPublicTrip, useDuplicateTrip, getGetPublicTripQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, IndianRupee, Copy, Globe, Share2 } from "lucide-react";
import { format } from "date-fns";

export function PublicTrip() {
  const params = useParams<{ shareToken: string }>();
  const { shareToken } = params;
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: trip, isLoading } = useGetPublicTrip(shareToken, {
    query: { queryKey: getGetPublicTripQueryKey(shareToken), enabled: !!shareToken },
  });
  const duplicateTrip = useDuplicateTrip();

  const handleCopy = () => {
    if (!trip) return;
    duplicateTrip.mutate({ tripId: (trip as any).id }, {
      onSuccess: (newTrip: any) => {
        queryClient.invalidateQueries({ queryKey: ["listTrips"] });
        navigate(`/trips/${newTrip.id}`);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-12 space-y-6 animate-pulse">
        <div className="h-12 bg-muted rounded w-2/3" />
        <div className="h-52 bg-muted rounded" />
        <div className="h-36 bg-muted rounded" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="max-w-3xl mx-auto py-24 text-center text-muted-foreground">
        <Globe className="h-16 w-16 mx-auto mb-4 opacity-30" />
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Trip not found</h2>
        <p>This shared itinerary may no longer be available or the link is incorrect.</p>
      </div>
    );
  }

  const days = Math.ceil(
    (new Date((trip as any).endDate).getTime() - new Date((trip as any).startDate).getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="max-w-3xl mx-auto py-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Top banner */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-4 py-2 rounded-full w-fit">
        <Share2 className="h-4 w-4" />
        Shared itinerary — view only
      </div>

      {/* Header */}
      <div>
        <h1 className="text-4xl font-serif font-bold">{(trip as any).name}</h1>
        <div className="flex items-center gap-4 mt-3 text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            {format(new Date((trip as any).startDate), "MMM d")} – {format(new Date((trip as any).endDate), "MMM d, yyyy")}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4" />
            {(trip as any).stopCount ?? 0} stops
          </span>
          {(trip as any).totalBudget && (
            <span className="flex items-center gap-1.5">
              <IndianRupee className="h-4 w-4" />
              ₹{Number((trip as any).totalBudget).toLocaleString()} budget
            </span>
          )}
        </div>
      </div>

      {/* Cover */}
      {(trip as any).coverPhoto && (
        <div className="rounded-xl overflow-hidden h-56">
          <img src={(trip as any).coverPhoto} alt={(trip as any).name} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Description */}
      {(trip as any).description && (
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-muted-foreground leading-relaxed">{(trip as any).description}</p>
          </CardContent>
        </Card>
      )}

      {/* Stops */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" />Itinerary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(trip as any).stops && (trip as any).stops.length > 0 ? (
            (trip as any).stops.map((stop: any, i: number) => (
              <div key={stop.id} className="flex gap-4 p-4 bg-muted/40 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">{i+1}</div>
                <div>
                  <p className="font-semibold">Stop {i + 1}</p>
                  <p className="text-sm text-muted-foreground">{stop.startDate} → {stop.endDate}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground text-sm">No stops added to this itinerary.</p>
          )}
        </CardContent>
      </Card>

      {/* Copy button */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-5 pb-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold">Like this itinerary?</p>
            <p className="text-sm text-muted-foreground">Copy it to your account and customize it for your own trip.</p>
          </div>
          <Button onClick={handleCopy} disabled={duplicateTrip.isPending}>
            <Copy className="h-4 w-4 mr-2" />
            {duplicateTrip.isPending ? "Copying..." : "Copy Trip"}
          </Button>
        </CardContent>
      </Card>

      {/* Share */}
      <div className="flex items-center justify-between pt-2 border-t">
        <p className="text-sm text-muted-foreground">Share this trip:</p>
        <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(window.location.href)}>
          <Copy className="h-4 w-4 mr-2" />Copy Link
        </Button>
      </div>
    </div>
  );
}
