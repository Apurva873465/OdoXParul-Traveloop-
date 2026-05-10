import { useParams, Link } from "wouter";
import {
  useGetTrip, useListStops, useListCities, useCreateStop, useDeleteStop,
  useAddActivityToStop, useRemoveActivityFromStop, useGetCityActivities,
  useOptimizeRoute,
  getGetTripQueryKey, getListStopsQueryKey, getListCitiesQueryKey, getGetCityActivitiesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Trash2, Search, Route, MapPin, Sparkles, X } from "lucide-react";

export function TripBuilder() {
  const params = useParams<{ id: string }>();
  const tripId = parseInt(params.id, 10);
  const queryClient = useQueryClient();

  const [citySearch, setCitySearch] = useState("");
  const [stopForm, setStopForm] = useState({ cityId: 0, startDate: "", endDate: "" });
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [selectedStop, setSelectedStop] = useState<number | null>(null);
  const [optimizeResult, setOptimizeResult] = useState<any>(null);

  const { data: trip } = useGetTrip(tripId, { query: { queryKey: getGetTripQueryKey(tripId), enabled: !!tripId } });
  const { data: stops } = useListStops(tripId, { query: { queryKey: getListStopsQueryKey(tripId), enabled: !!tripId } });
  const { data: cities } = useListCities(
    { q: citySearch },
    { query: { enabled: citySearch.length >= 2, queryKey: getListCitiesQueryKey({ q: citySearch }) } }
  );
  const activeCityId = selectedStop ? (stops?.find((s: any) => s.id === selectedStop)?.city?.id ?? 0) : 0;
  const { data: cityActivities } = useGetCityActivities(activeCityId, {
    query: { enabled: !!selectedStop && activeCityId > 0, queryKey: getGetCityActivitiesQueryKey(activeCityId) },
  });

  const createStop = useCreateStop();
  const deleteStop = useDeleteStop();
  const addActivity = useAddActivityToStop();
  const removeActivity = useRemoveActivityFromStop();
  const optimizeRoute = useOptimizeRoute();

  const invalidateStops = () => queryClient.invalidateQueries({ queryKey: getListStopsQueryKey(tripId) });

  const handleAddStop = () => {
    if (!stopForm.cityId || !stopForm.startDate || !stopForm.endDate) return;
    createStop.mutate({ tripId, data: stopForm }, { onSuccess: () => { invalidateStops(); setSelectedCity(null); setStopForm({ cityId: 0, startDate: "", endDate: "" }); } });
  };

  const handleDeleteStop = (stopId: number) => {
    deleteStop.mutate({ stopId }, { onSuccess: invalidateStops });
  };

  const handleAddActivity = (stopId: number, activityId: number) => {
    addActivity.mutate({ stopId, data: { activityId } }, { onSuccess: invalidateStops });
  };

  const handleRemoveActivity = (stopActivityId: number) => {
    removeActivity.mutate({ stopActivityId }, { onSuccess: invalidateStops });
  };

  const handleOptimize = () => {
    optimizeRoute.mutate({ tripId }, { onSuccess: (result: any) => setOptimizeResult(result) });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/trips/${tripId}`}><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <h1 className="text-3xl font-serif font-bold">Itinerary Builder</h1>
            <p className="text-muted-foreground">{trip?.name}</p>
          </div>
        </div>
        <Button variant="outline" onClick={handleOptimize} disabled={optimizeRoute.isPending || !stops?.length}>
          <Route className="h-4 w-4 mr-2" />
          {optimizeRoute.isPending ? "Optimizing..." : "Optimize Route"}
        </Button>
      </div>

      {optimizeResult && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Optimized Route Suggestion</p>
                <p className="text-sm text-muted-foreground mt-1">{optimizeResult.reasoning}</p>
                <p className="text-sm mt-1"><span className="font-medium">Suggested:</span> {optimizeResult.suggestedOrder?.join(" → ")}</p>
                {optimizeResult.estimatedSavings && <p className="text-sm text-primary mt-1">Saves: {optimizeResult.estimatedSavings}</p>}
              </div>
              <Button variant="ghost" size="icon" className="shrink-0" onClick={() => setOptimizeResult(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Stop Panel */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Plus className="h-5 w-5 text-primary" />Add Stop</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Search City</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Type city name..."
                  value={citySearch}
                  onChange={e => setCitySearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {cities && cities.length > 0 && !selectedCity && (
              <div className="border rounded-lg divide-y max-h-52 overflow-y-auto">
                {cities.map((city: any) => (
                  <button
                    key={city.id}
                    className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-center gap-3"
                    onClick={() => { setSelectedCity(city); setStopForm(f => ({ ...f, cityId: city.id })); setCitySearch(city.name); }}
                  >
                    {city.image && <img src={city.image} alt={city.name} className="w-10 h-10 rounded object-cover shrink-0" />}
                    <div>
                      <p className="font-medium">{city.name}</p>
                      <p className="text-xs text-muted-foreground">{city.country}{city.region ? ` · ${city.region}` : ""}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {selectedCity && (
              <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg flex items-center gap-3">
                <MapPin className="h-4 w-4 text-primary shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-sm">{selectedCity.name}, {selectedCity.country}</p>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setSelectedCity(null); setStopForm(f => ({ ...f, cityId: 0 })); setCitySearch(""); }}>
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Start Date</Label>
                <Input type="date" value={stopForm.startDate} onChange={e => setStopForm(f => ({ ...f, startDate: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label>End Date</Label>
                <Input type="date" value={stopForm.endDate} onChange={e => setStopForm(f => ({ ...f, endDate: e.target.value }))} className="mt-1" />
              </div>
            </div>

            <Button
              className="w-full"
              onClick={handleAddStop}
              disabled={!stopForm.cityId || !stopForm.startDate || !stopForm.endDate || createStop.isPending}
            >
              <Plus className="h-4 w-4 mr-2" />
              {createStop.isPending ? "Adding..." : "Add Stop"}
            </Button>
          </CardContent>
        </Card>

        {/* Stops List */}
        <div className="space-y-3">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <Route className="h-5 w-5 text-primary" />
            Current Stops ({stops?.length ?? 0})
          </h2>
          {stops && stops.length > 0 ? (
            stops.map((stop: any, i: number) => (
              <Card key={stop.id} className={`transition-all ${selectedStop === stop.id ? "ring-2 ring-primary" : ""}`}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</div>
                      <div>
                        <p className="font-semibold">{stop.city?.name ?? "Unknown"}, {stop.city?.country}</p>
                        <p className="text-xs text-muted-foreground">{stop.startDate} → {stop.endDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedStop(selectedStop === stop.id ? null : stop.id)}>
                        {selectedStop === stop.id ? "Hide" : "Activities"}
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteStop(stop.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Activities */}
                  {stop.activities && stop.activities.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {stop.activities.map((sa: any) => (
                        <Badge key={sa.id} variant="secondary" className="flex items-center gap-1 pr-1">
                          {sa.activity?.name}
                          <button onClick={() => handleRemoveActivity(sa.id)} className="ml-1 hover:text-destructive">
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* City activity suggestions */}
                  {selectedStop === stop.id && cityActivities && (
                    <div className="mt-3 pt-3 border-t">
                      <p className="text-xs font-medium text-muted-foreground mb-2">Add activities:</p>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {(cityActivities as any[]).map((activity: any) => {
                          const alreadyAdded = stop.activities?.some((sa: any) => sa.activity?.id === activity.id);
                          return (
                            <button
                              key={activity.id}
                              disabled={alreadyAdded || addActivity.isPending}
                              onClick={() => handleAddActivity(stop.id, activity.id)}
                              className="w-full flex items-center justify-between text-left text-sm px-3 py-2 rounded-md hover:bg-muted/50 transition-colors disabled:opacity-50"
                            >
                              <span>{activity.name}</span>
                              <span className="text-muted-foreground text-xs">{activity.cost ? `$${activity.cost}` : "Free"}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center text-muted-foreground">
                <MapPin className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p>No stops yet. Search for a city to add your first stop.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
