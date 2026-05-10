import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateTrip } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Plane } from "lucide-react";
import { Link } from "wouter";

export function TripNew() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const createTrip = useCreateTrip();

  const [form, setForm] = useState({
    name: "",
    startDate: "",
    endDate: "",
    description: "",
    totalBudget: "",
    status: "upcoming" as const,
    coverPhoto: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTrip.mutate(
      {
        data: {
          name: form.name,
          startDate: form.startDate,
          endDate: form.endDate,
          description: form.description || undefined,
          totalBudget: form.totalBudget ? Number(form.totalBudget) : undefined,
          coverPhoto: form.coverPhoto || undefined,
        },
      },
      {
        onSuccess: (trip: any) => {
          queryClient.invalidateQueries({ queryKey: ["listTrips"] });
          navigate(`/trips/${trip.id}`);
        },
      }
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/trips">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-serif font-bold">Plan New Trip</h1>
          <p className="text-muted-foreground">Set up your next adventure.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plane className="h-5 w-5 text-primary" />
            Trip Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="name">Trip Name *</Label>
              <Input
                id="name"
                required
                placeholder="e.g. Japan Cherry Blossom Tour"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  required
                  value={form.startDate}
                  onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="endDate">End Date *</Label>
                <Input
                  id="endDate"
                  type="date"
                  required
                  value={form.endDate}
                  onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="What's this trip about? Add any notes or inspiration..."
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={3}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="budget">Budget (INR)</Label>
                <Input
                  id="budget"
                  type="number"
                  placeholder="e.g. 3000"
                  value={form.totalBudget}
                  onChange={e => setForm(f => ({ ...f, totalBudget: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as any }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="coverPhoto">Cover Photo URL</Label>
              <Input
                id="coverPhoto"
                placeholder="https://images.unsplash.com/..."
                value={form.coverPhoto}
                onChange={e => setForm(f => ({ ...f, coverPhoto: e.target.value }))}
                className="mt-1"
              />
            </div>

            {form.coverPhoto && (
              <div className="rounded-lg overflow-hidden h-40">
                <img src={form.coverPhoto} alt="Cover preview" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createTrip.isPending} className="flex-1">
                {createTrip.isPending ? "Creating..." : "Create Trip"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/trips">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
