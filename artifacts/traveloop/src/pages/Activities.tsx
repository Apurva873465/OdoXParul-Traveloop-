import { useState } from "react";
import { useListActivities } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Clock, IndianRupee, MapPin, Tag } from "lucide-react";

const ACTIVITY_TYPES = ["sightseeing", "culture", "food", "nature", "adventure", "shopping", "wellness"];

export function Activities() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [maxCost, setMaxCost] = useState("");

  const { data: activities, isLoading } = useListActivities({
    q: search || undefined,
    type: typeFilter !== "all" ? typeFilter : undefined,
    maxCost: maxCost ? Number(maxCost) : undefined,
  });

  const typeColors: Record<string, string> = {
    sightseeing: "bg-blue-100 text-blue-700",
    culture: "bg-purple-100 text-purple-700",
    food: "bg-orange-100 text-orange-700",
    nature: "bg-green-100 text-green-700",
    adventure: "bg-red-100 text-red-700",
    shopping: "bg-pink-100 text-pink-700",
    wellness: "bg-teal-100 text-teal-700",
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-serif font-bold">Activities</h1>
        <p className="text-muted-foreground mt-1">Browse things to do across the world.</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search activities..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {ACTIVITY_TYPES.map(t => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="relative w-40">
          <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Max cost"
            type="number"
            value={maxCost}
            onChange={e => setMaxCost(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-48 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {activities?.map((activity: any) => (
            <Card key={activity.id} className="overflow-hidden hover-elevate group">
              {activity.image && (
                <div className="h-36 overflow-hidden">
                  <img src={activity.image} alt={activity.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              )}
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold leading-tight">{activity.name}</h3>
                  {activity.type && (
                    <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 font-medium ${typeColors[activity.type] ?? "bg-gray-100 text-gray-700"}`}>
                      {activity.type}
                    </span>
                  )}
                </div>
                {activity.cityName && (
                  <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {activity.cityName}
                  </p>
                )}
                {activity.description && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{activity.description}</p>
                )}
                <div className="flex items-center gap-3 mt-3 text-sm">
                  {activity.cost != null && (
                    <span className="flex items-center gap-1 font-medium text-primary">
                      <IndianRupee className="h-3.5 w-3.5" />
                      {activity.cost === 0 ? "Free" : `₹${activity.cost}`}
                    </span>
                  )}
                  {activity.duration != null && (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {activity.duration}h
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activities?.length === 0 && !isLoading && (
        <div className="text-center py-16 text-muted-foreground">
          <Tag className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No activities found</p>
          <p className="text-sm mt-1">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}
