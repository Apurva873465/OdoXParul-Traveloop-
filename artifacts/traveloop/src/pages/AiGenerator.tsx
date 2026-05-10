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
import { Sparkles, MapPin, IndianRupee, Calendar, Package, Route, Loader2 } from "lucide-react";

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

  const [status, setStatus] = useState<"idle" | "generating" | "saving">("idle");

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
    setStatus("generating");
    generateTrip.mutate(
      { data: form },
      {
        onSuccess: (result: any) => {
          setStatus("saving");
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
              onError: () => setStatus("idle"),
            }
          );
        },
        onError: () => setStatus("idle"),
      }
    );
  };

  const isLoading = status === "generating" || status === "saving";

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
                  placeholder="e.g. Rajasthan, India"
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
            disabled={isLoading || !form.destination}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                {status === "generating" ? "Creating your itinerary..." : "Saving your trip..."}
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5 mr-2" />
                Generate &amp; Save Trip
              </>
            )}
          </Button>
        </div>

        {/* Status panel */}
        <div>
          {status === "generating" && (
            <Card className="border-primary/20 bg-primary/5 h-full">
              <CardContent className="py-16 text-center flex flex-col items-center justify-center h-full">
                <Loader2 className="h-12 w-12 mb-4 animate-spin text-primary" />
                <p className="font-semibold text-lg">Creating your perfect itinerary...</p>
                <p className="text-muted-foreground text-sm mt-1">Our AI is researching destinations, activities, and costs.</p>
              </CardContent>
            </Card>
          )}

          {status === "saving" && (
            <Card className="border-primary/20 bg-primary/5 h-full">
              <CardContent className="py-16 text-center flex flex-col items-center justify-center h-full">
                <Loader2 className="h-12 w-12 mb-4 animate-spin text-primary" />
                <p className="font-semibold text-lg">Saving your trip...</p>
                <p className="text-muted-foreground text-sm mt-1">Almost there — setting up your itinerary builder.</p>
              </CardContent>
            </Card>
          )}

          {status === "idle" && (
            <Card className="border-dashed h-full min-h-64">
              <CardContent className="py-16 text-center text-muted-foreground h-full flex flex-col items-center justify-center">
                <Sparkles className="h-14 w-14 mx-auto mb-4 opacity-20" />
                <p className="font-medium text-lg">Your trip will be created instantly</p>
                <p className="text-sm mt-1 max-w-xs">Fill in your preferences and click Generate — your trip will be saved automatically and you'll land in the itinerary builder.</p>
                <div className="mt-6 flex flex-col gap-2 text-xs text-left max-w-xs w-full">
                  {[
                    { icon: MapPin, text: "AI plans your day-by-day route" },
                    { icon: IndianRupee, text: "Budget breakdown per day" },
                    { icon: Package, text: "Packing list included" },
                    { icon: Route, text: "Optimised city order" },
                    { icon: Calendar, text: "Saved directly to your trips" },
                  ].map(({ icon: Icon, text }) => (
                    <div key={text} className="flex items-center gap-2 text-muted-foreground">
                      <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
                      {text}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
