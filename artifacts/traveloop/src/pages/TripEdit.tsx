import { useParams, Link, useLocation } from "wouter";
import { useGetTrip, useUpdateTrip, getGetTripQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save } from "lucide-react";

export function TripEdit() {
  const params = useParams<{ id: string }>();
  const tripId = parseInt(params.id, 10);
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: trip, isLoading } = useGetTrip(tripId, {
    query: { queryKey: getGetTripQueryKey(tripId), enabled: !!tripId },
  });
  const updateTrip = useUpdateTrip();

  const [form, setForm] = useState({
    name: "", startDate: "", endDate: "", description: "",
    totalBudget: "", status: "upcoming", coverPhoto: "",
  });

  useEffect(() => {
    if (trip) {
      setForm({
        name: trip.name ?? "",
        startDate: trip.startDate ?? "",
        endDate: trip.endDate ?? "",
        description: trip.description ?? "",
        totalBudget: trip.totalBudget ? String(trip.totalBudget) : "",
        status: trip.status ?? "upcoming",
        coverPhoto: trip.coverPhoto ?? "",
      });
    }
  }, [trip]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateTrip.mutate(
      {
        tripId,
        data: {
          name: form.name,
          startDate: form.startDate,
          endDate: form.endDate,
          description: form.description || undefined,
          totalBudget: form.totalBudget ? Number(form.totalBudget) : undefined,
          status: form.status as any,
          coverPhoto: form.coverPhoto || undefined,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetTripQueryKey(tripId) });
          navigate(`/trips/${tripId}`);
        },
      }
    );
  };

  if (isLoading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-muted rounded w-1/3" /><div className="h-64 bg-muted rounded" /></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/trips/${tripId}`}><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-3xl font-serif font-bold">Edit Trip</h1>
          <p className="text-muted-foreground">Update the details of your trip.</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Trip Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="name">Trip Name *</Label>
              <Input id="name" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Start Date *</Label>
                <Input id="startDate" type="date" required value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="endDate">End Date *</Label>
                <Input id="endDate" type="date" required value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} className="mt-1" />
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="budget">Budget (INR)</Label>
                <Input id="budget" type="number" value={form.totalBudget} onChange={e => setForm(f => ({ ...f, totalBudget: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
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
              <Input id="coverPhoto" value={form.coverPhoto} onChange={e => setForm(f => ({ ...f, coverPhoto: e.target.value }))} placeholder="https://..." className="mt-1" />
            </div>
            {form.coverPhoto && (
              <div className="rounded-lg overflow-hidden h-36">
                <img src={form.coverPhoto} alt="Cover preview" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={updateTrip.isPending} className="flex-1">
                <Save className="h-4 w-4 mr-2" />
                {updateTrip.isPending ? "Saving..." : "Save Changes"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href={`/trips/${tripId}`}>Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
