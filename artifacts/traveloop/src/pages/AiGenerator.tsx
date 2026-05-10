import { useState } from "react";
import { useGenerateTrip, useCreateTrip } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, MapPin, IndianRupee, Calendar, Package, Route, Plus, Loader2 } from "lucide-react";

const INTERESTS = ["history", "food", "nature", "art", "adventure", "nightlife", "shopping", "wellness", "architecture", "beaches", "hiking", "photography"];
const TRAVEL_STYLES = ["budget", "balanced", "comfort", "luxury"];
const GROUP_TYPES = ["solo", "couple", "family", "group"];

export function AiGenerator() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    destination: "",
    durationDays: 7,
    budget: 50000,
    interests: [] as string[],
    travelStyle: "balanced",
    groupType: "solo",
    currency: "INR",
  });

  const [result, setResult] = useState<any>(null);
  const generateTrip = useGenerateTrip();
  const createTrip = useCreateTrip();

  const toggleInterest = (interest: string) => {
    setForm(f => ({
      ...f,
      interests: f.interests.includes(interest)
        ? f.interests.filter(i => i !== interest)
        : [...f.interests, interest],
    }));
  };

  const handleGenerate = () => {
    generateTrip.mutate(
      { data: form },
      {
        onSuccess: (data: any) => setResult(data),
      }
    );
  };

  const handleSaveTrip = () => {
    if (!result) return;
    const today = new Date();
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + form.durationDays);

    createTrip.mutate(
      {
        data: {
          name: result.name,
          startDate: today.toISOString().split("T")[0],
          endDate: endDate.toISOString().split("T")[0],
          description: result.summary,
          totalBudget: result.estimatedBudget,
        },
      },
      {
        onSuccess: (trip: any) => {
          queryClient.invalidateQueries({ queryKey: ["listTrips"] });
          navigate(`/trips/${trip.id}/builder`);
        },
      }
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-serif font-bold flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-primary" />
          AI Trip Generator
        </h1>
        <p className="text-muted-foreground mt-1">Describe your dream trip and our AI will create a complete itinerary for you.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" />Destination</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Where do you want to go? *</Label>
                <Input
                  placeholder="e.g. Tokyo and Kyoto, Japan"
                  value={form.destination}
                  onChange={e => setForm(f => ({ ...f, destination: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Duration (days) *</Label>
                  <Input
                    type="number"
                    min={1}
                    max={60}
                    value={form.durationDays}
                    onChange={e => setForm(f => ({ ...f, durationDays: Number(e.target.value) }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Budget (INR) *</Label>
                  <Input
                    type="number"
                    min={100}
                    value={form.budget}
                    onChange={e => setForm(f => ({ ...f, budget: Number(e.target.value) }))}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Travel Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Travel Style</Label>
                  <Select value={form.travelStyle} onValueChange={v => setForm(f => ({ ...f, travelStyle: v }))}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TRAVEL_STYLES.map(s => <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Group Type</Label>
                  <Select value={form.groupType} onValueChange={v => setForm(f => ({ ...f, groupType: v }))}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {GROUP_TYPES.map(g => <SelectItem key={g} value={g}>{g.charAt(0).toUpperCase() + g.slice(1)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Interests (select all that apply)</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {INTERESTS.map(interest => (
                    <button
                      key={interest}
                      onClick={() => toggleInterest(interest)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                        form.interests.includes(interest)
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background border-border hover:border-primary/50"
                      }`}
                    >
                      {interest.charAt(0).toUpperCase() + interest.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            size="lg"
            className="w-full"
            onClick={handleGenerate}
            disabled={generateTrip.isPending || !form.destination}
          >
            {generateTrip.isPending ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Generating your itinerary...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5 mr-2" />
                Generate Trip Plan
              </>
            )}
          </Button>
        </div>

        {/* Result */}
        <div>
          {generateTrip.isPending && (
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="py-16 text-center">
                <Loader2 className="h-12 w-12 mx-auto mb-4 animate-spin text-primary" />
                <p className="font-semibold text-lg">Creating your perfect itinerary...</p>
                <p className="text-muted-foreground text-sm mt-1">Our AI is researching destinations, activities, and costs.</p>
              </CardContent>
            </Card>
          )}

          {result && !generateTrip.isPending && (
            <div className="space-y-4">
              {/* Trip overview */}
              <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                <CardContent className="pt-5">
                  <h2 className="text-2xl font-serif font-bold">{result.name}</h2>
                  <p className="text-muted-foreground mt-2 leading-relaxed">{result.summary}</p>
                  <div className="flex items-center gap-4 mt-4 text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <IndianRupee className="h-4 w-4 text-primary" />
                      Est. ₹{Number(result.estimatedBudget).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <Calendar className="h-4 w-4 text-primary" />
                      {form.durationDays} days
                    </span>
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <MapPin className="h-4 w-4 text-primary" />
                      {result.cities?.length} cities
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Cities */}
              {result.cities && (
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Route className="h-4 w-4 text-primary" />Route</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {result.cities.map((city: string, i: number) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <Badge variant="secondary" className="text-sm">{city}</Badge>
                          {i < result.cities.length - 1 && <span className="text-muted-foreground">→</span>}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Day-by-day itinerary */}
              {result.itinerary && (
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" />Day-by-Day Plan</CardTitle></CardHeader>
                  <CardContent className="space-y-3 max-h-64 overflow-y-auto">
                    {result.itinerary.map((day: any) => (
                      <div key={day.day} className="flex gap-3">
                        <div className="w-14 h-14 rounded-lg bg-primary/10 flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs text-primary font-medium">Day</span>
                          <span className="text-xl font-bold text-primary">{day.day}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{day.city}</p>
                          <ul className="mt-1 space-y-0.5">
                            {day.activities?.map((act: string, i: number) => (
                              <li key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                                <span className="text-primary mt-0.5">•</span>{act}
                              </li>
                            ))}
                          </ul>
                          {day.estimatedCost && <p className="text-xs text-muted-foreground mt-1">~₹{day.estimatedCost}/day</p>}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Packing */}
              {result.packingSuggestions && result.packingSuggestions.length > 0 && (
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Package className="h-4 w-4 text-primary" />Pack This</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1.5">
                      {result.packingSuggestions.map((item: string, i: number) => (
                        <Badge key={i} variant="outline" className="text-xs">{item}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Button size="lg" className="w-full" onClick={handleSaveTrip} disabled={createTrip.isPending}>
                <Plus className="h-5 w-5 mr-2" />
                {createTrip.isPending ? "Saving..." : "Save This Trip"}
              </Button>
            </div>
          )}

          {!result && !generateTrip.isPending && (
            <Card className="border-dashed h-full min-h-64">
              <CardContent className="py-16 text-center text-muted-foreground h-full flex flex-col items-center justify-center">
                <Sparkles className="h-14 w-14 mx-auto mb-4 opacity-20" />
                <p className="font-medium text-lg">Your AI itinerary will appear here</p>
                <p className="text-sm mt-1 max-w-xs">Fill in your preferences and click Generate to create a personalized travel plan.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
