import { useState } from "react";
import { useListCities } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, MapPin, IndianRupee, TrendingUp, ArrowRight } from "lucide-react";

export function Cities() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const { data: cities, isLoading } = useListCities({ q: debouncedSearch || undefined });

  const handleSearch = (val: string) => {
    setSearch(val);
    clearTimeout((window as any)._citySearchTimeout);
    (window as any)._citySearchTimeout = setTimeout(() => setDebouncedSearch(val), 300);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-serif font-bold">Explore Cities</h1>
        <p className="text-muted-foreground mt-1">Discover destinations for your next adventure.</p>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Search cities or countries..."
          value={search}
          onChange={e => handleSearch(e.target.value)}
          className="pl-10 h-12 text-base"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-64 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cities?.map((city: any) => (
            <Card key={city.id} className="overflow-hidden hover-elevate group cursor-pointer">
              <div className="relative h-44 overflow-hidden">
                {city.image ? (
                  <img src={city.image} alt={city.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="h-12 w-12 text-primary/30" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="font-bold text-white text-xl leading-tight">{city.name}</h3>
                  <p className="text-white/80 text-sm">{city.country}{city.region ? ` · ${city.region}` : ""}</p>
                </div>
              </div>
              <CardContent className="pt-4 pb-4">
                {city.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{city.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {city.costIndex != null && (
                      <span className="flex items-center gap-1">
                        <IndianRupee className="h-3.5 w-3.5" />
                        Cost: {city.costIndex < 40 ? "Budget" : city.costIndex < 70 ? "Mid-range" : "Expensive"}
                      </span>
                    )}
                    {city.popularity != null && (
                      <span className="flex items-center gap-1">
                        <TrendingUp className="h-3.5 w-3.5" />
                        {city.popularity}% popular
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {cities?.length === 0 && !isLoading && (
        <div className="text-center py-16 text-muted-foreground">
          <MapPin className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No cities found for "{search}"</p>
          <p className="text-sm mt-1">Try a different search term.</p>
        </div>
      )}
    </div>
  );
}
