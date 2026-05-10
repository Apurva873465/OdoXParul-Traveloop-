import { useParams, Link } from "wouter";
import {
  useGetTrip,
  useListStops,
  useDeleteTrip,
  useShareTrip,
  useGetAiTripSummary,
  getGetTripQueryKey,
  getListStopsQueryKey,
  getGetAiTripSummaryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Calendar, MapPin, IndianRupee, Package, FileText,
  Edit, Share2, Trash2, Plus, Sparkles, Route, Copy, Globe
} from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { useLocation } from "wouter";

export function TripDetail() {
  const params = useParams<{ id: string }>();
  const tripId = parseInt(params.id, 10);
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [showSummary, setShowSummary] = useState(false);

  const { data: trip, isLoading } = useGetTrip(tripId, {
    query: { queryKey: getGetTripQueryKey(tripId), enabled: !!tripId },
  });
  const { data: stops } = useListStops(tripId, {
    query: { queryKey: getListStopsQueryKey(tripId), enabled: !!tripId },
  });
  const { data: summary, isLoading: summaryLoading } = useGetAiTripSummary(tripId, {
    query: { queryKey: getGetAiTripSummaryQueryKey(tripId), enabled: showSummary && !!tripId },
  });

  const deleteTrip = useDeleteTrip();
  const shareTrip = useShareTrip();

  const handleDelete = () => {
    if (!confirm("Delete this trip? This action cannot be undone.")) return;
    deleteTrip.mutate({ tripId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["listTrips"] });
        navigate("/trips");
      },
    });
  };

  const handleShare = () => {
    shareTrip.mutate({ tripId }, {
      onSuccess: (data: any) => {
        setShareUrl(window.location.origin + data.shareUrl);
      },
    });
  };

  const statusColors: Record<string, string> = {
    upcoming: "bg-blue-100 text-blue-700",
    ongoing: "bg-green-100 text-green-700",
    completed: "bg-gray-100 text-gray-700",
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-muted rounded w-1/3" />
        <div className="h-48 bg-muted rounded" />
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-24 bg-muted rounded" />)}
        </div>
      </div>
    );
  }

  if (!trip) return <div className="text-center py-24 text-muted-foreground">Trip not found.</div>;

  const days = Math.ceil(
    (new Date(trip.endDate).getTime() - new Date(trip.startDate).getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/trips"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-serif font-bold">{trip.name}</h1>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider ${statusColors[trip.status ?? "upcoming"]}`}>
                {trip.status}
              </span>
            </div>
            <p className="text-muted-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {format(new Date(trip.startDate), "MMM d")} – {format(new Date(trip.endDate), "MMM d, yyyy")}
              <span className="text-muted-foreground/60">·</span>
              {days} days
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/trips/${tripId}/edit`}><Edit className="h-4 w-4 mr-1" />Edit</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare} disabled={shareTrip.isPending}>
            <Share2 className="h-4 w-4 mr-1" />Share
          </Button>
          <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleteTrip.isPending}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Cover photo */}
      {trip.coverPhoto && (
        <div className="rounded-xl overflow-hidden h-56">
          <img src={trip.coverPhoto} alt={trip.name} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Share URL */}
      {shareUrl && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">Public link:</span>
              <code className="font-mono text-xs bg-background px-2 py-0.5 rounded border truncate max-w-xs">{shareUrl}</code>
            </div>
            <Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(shareUrl)}>
              <Copy className="h-3.5 w-3.5 mr-1" />Copy
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4 flex items-center gap-3">
            <MapPin className="h-8 w-8 text-primary p-1.5 bg-primary/10 rounded-lg shrink-0" />
            <div>
              <p className="text-2xl font-bold">{(trip as any).stopCount ?? 0}</p>
              <p className="text-xs text-muted-foreground">Stops</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 flex items-center gap-3">
            <Calendar className="h-8 w-8 text-primary p-1.5 bg-primary/10 rounded-lg shrink-0" />
            <div>
              <p className="text-2xl font-bold">{days}</p>
              <p className="text-xs text-muted-foreground">Days</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 flex items-center gap-3">
            <IndianRupee className="h-8 w-8 text-primary p-1.5 bg-primary/10 rounded-lg shrink-0" />
            <div>
              <p className="text-2xl font-bold">{trip.totalBudget ? `₹${Number(trip.totalBudget).toLocaleString()}` : "—"}</p>
              <p className="text-xs text-muted-foreground">Budget</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 flex items-center gap-3">
            <Globe className="h-8 w-8 text-primary p-1.5 bg-primary/10 rounded-lg shrink-0" />
            <div>
              <p className="text-2xl font-bold">{trip.isPublic ? "Public" : "Private"}</p>
              <p className="text-xs text-muted-foreground">Visibility</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick nav */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: `/trips/${tripId}/builder`, icon: Plus, label: "Itinerary Builder" },
          { href: `/trips/${tripId}/budget`, icon: IndianRupee, label: "Budget" },
          { href: `/trips/${tripId}/packing`, icon: Package, label: "Packing List" },
          { href: `/trips/${tripId}/notes`, icon: FileText, label: "Notes" },
        ].map(({ href, icon: Icon, label }) => (
          <Button key={href} variant="outline" className="h-auto py-4 flex-col gap-2 hover-elevate" asChild>
            <Link href={href}>
              <Icon className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">{label}</span>
            </Link>
          </Button>
        ))}
      </div>

      {/* Description */}
      {trip.description && (
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-muted-foreground leading-relaxed">{trip.description}</p>
          </CardContent>
        </Card>
      )}

      {/* AI Summary */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-primary" />
              AI Trip Summary
            </CardTitle>
            {!showSummary && (
              <Button size="sm" variant="outline" onClick={() => setShowSummary(true)}>
                Generate
              </Button>
            )}
          </div>
        </CardHeader>
        {showSummary && (
          <CardContent>
            {summaryLoading ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-4 bg-muted rounded w-full" />
                <div className="h-4 bg-muted rounded w-5/6" />
                <div className="h-4 bg-muted rounded w-4/6" />
              </div>
            ) : summary ? (
              <div className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">{(summary as any).summary}</p>
                {(summary as any).highlights && (
                  <ul className="space-y-1">
                    {(summary as any).highlights.map((h: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="text-primary mt-0.5">•</span>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </CardContent>
        )}
      </Card>

      {/* Stops Timeline */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Route className="h-5 w-5 text-primary" />
              Itinerary
            </CardTitle>
            <Button size="sm" asChild>
              <Link href={`/trips/${tripId}/builder`}>
                <Plus className="h-4 w-4 mr-1" />Add Stop
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {stops && stops.length > 0 ? (
            <div className="space-y-3">
              {stops.map((stop: any, index: number) => (
                <div key={stop.id} className="flex items-start gap-4 p-4 bg-muted/40 rounded-lg border border-border/50">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold">
                      {stop.city?.name ?? "Unknown City"}
                      {stop.city?.country && <span className="font-normal text-muted-foreground">, {stop.city.country}</span>}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {format(new Date(stop.startDate), "MMM d")} – {format(new Date(stop.endDate), "MMM d")}
                    </p>
                    {stop.activities && stop.activities.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {stop.activities.slice(0, 4).map((sa: any) => (
                          <span key={sa.id} className="text-xs bg-background border border-border px-2 py-0.5 rounded-full">
                            {sa.activity?.name}
                          </span>
                        ))}
                        {stop.activities.length > 4 && (
                          <span className="text-xs text-muted-foreground py-0.5">+{stop.activities.length - 4} more</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              <MapPin className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No stops added yet</p>
              <p className="text-sm mt-1">Use the Itinerary Builder to add cities to your trip.</p>
              <Button size="sm" className="mt-4" asChild>
                <Link href={`/trips/${tripId}/builder`}>Open Builder</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
