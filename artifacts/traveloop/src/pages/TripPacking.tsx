import { useParams, Link } from "wouter";
import {
  useGetTrip, useListPackingItems, useCreatePackingItem, useUpdatePackingItem, useDeletePackingItem,
  useGetAiPackingSuggestions,
  getGetTripQueryKey, getListPackingItemsQueryKey, getGetAiPackingSuggestionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Plus, Trash2, Check, Package, Sparkles, RotateCcw } from "lucide-react";

const CATEGORIES = ["clothing", "documents", "electronics", "toiletries", "health", "other"];
const CATEGORY_COLORS: Record<string, string> = {
  clothing: "bg-blue-100 text-blue-700",
  documents: "bg-amber-100 text-amber-700",
  electronics: "bg-purple-100 text-purple-700",
  toiletries: "bg-pink-100 text-pink-700",
  health: "bg-green-100 text-green-700",
  other: "bg-gray-100 text-gray-700",
};

export function TripPacking() {
  const params = useParams<{ id: string }>();
  const tripId = parseInt(params.id, 10);
  const queryClient = useQueryClient();
  const [newItem, setNewItem] = useState("");
  const [newCategory, setNewCategory] = useState("other");
  const [filterCat, setFilterCat] = useState("all");
  const [showAI, setShowAI] = useState(false);

  const { data: trip } = useGetTrip(tripId, { query: { queryKey: getGetTripQueryKey(tripId), enabled: !!tripId } });
  const { data: items, isLoading } = useListPackingItems(tripId, { query: { queryKey: getListPackingItemsQueryKey(tripId), enabled: !!tripId } });
  const { data: aiSuggestions, isLoading: aiLoading } = useGetAiPackingSuggestions(tripId, {
    query: { queryKey: getGetAiPackingSuggestionsQueryKey(tripId), enabled: showAI && !!tripId },
  });

  const createItem = useCreatePackingItem();
  const updateItem = useUpdatePackingItem();
  const deleteItem = useDeletePackingItem();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListPackingItemsQueryKey(tripId) });

  const handleAdd = () => {
    if (!newItem.trim()) return;
    createItem.mutate({ tripId, data: { name: newItem.trim(), category: newCategory } }, {
      onSuccess: () => { setNewItem(""); invalidate(); },
    });
  };

  const handleToggle = (itemId: number, isPacked: boolean) => {
    updateItem.mutate({ itemId, data: { isPacked: !isPacked } }, { onSuccess: invalidate });
  };

  const handleDelete = (itemId: number) => {
    deleteItem.mutate({ itemId }, { onSuccess: invalidate });
  };

  const handleAddAiSuggestion = (name: string, category: string) => {
    createItem.mutate({ tripId, data: { name, category: category || "other" } }, { onSuccess: invalidate });
  };

  const filteredItems = items?.filter((item: any) => filterCat === "all" || item.category === filterCat) ?? [];
  const packedCount = items?.filter((i: any) => i.isPacked).length ?? 0;
  const totalCount = items?.length ?? 0;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/trips/${tripId}`}><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <h1 className="text-3xl font-serif font-bold">Packing List</h1>
            <p className="text-muted-foreground">{trip?.name}</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => setShowAI(!showAI)}>
          <Sparkles className="h-4 w-4 mr-2" />
          AI Suggestions
        </Button>
      </div>

      {/* Progress */}
      {totalCount > 0 && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{packedCount} of {totalCount} packed</span>
              <span className="text-sm text-muted-foreground">{Math.round((packedCount / totalCount) * 100)}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(packedCount / totalCount) * 100}%` }} />
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Suggestions Panel */}
      {showAI && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" />
              AI Packing Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {aiLoading ? (
              <div className="space-y-2 animate-pulse">
                {[1,2,3,4,5].map(i => <div key={i} className="h-8 bg-muted rounded" />)}
              </div>
            ) : aiSuggestions && (aiSuggestions as any).items ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground mb-3">{(aiSuggestions as any).reasoning}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {(aiSuggestions as any).items.map((item: any, i: number) => {
                    const alreadyAdded = items?.some((x: any) => x.name.toLowerCase() === item.name.toLowerCase());
                    return (
                      <div key={i} className="flex items-center justify-between bg-background rounded-lg border px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-1.5 py-0.5 rounded ${CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.other}`}>
                            {item.category}
                          </span>
                          <span className="text-sm">{item.name}</span>
                        </div>
                        <Button variant="ghost" size="sm" disabled={alreadyAdded || createItem.isPending} onClick={() => handleAddAiSuggestion(item.name, item.category)}>
                          {alreadyAdded ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Plus className="h-3.5 w-3.5" />}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}

      {/* Add Item */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex gap-3">
            <Input
              placeholder="Add an item..."
              value={newItem}
              onChange={e => setNewItem(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") handleAdd(); }}
              className="flex-1"
            />
            <Select value={newCategory} onValueChange={setNewCategory}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button onClick={handleAdd} disabled={createItem.isPending || !newItem.trim()}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Category Filters */}
      <div className="flex gap-2 flex-wrap">
        <Button variant={filterCat === "all" ? "default" : "outline"} size="sm" onClick={() => setFilterCat("all")}>All ({totalCount})</Button>
        {CATEGORIES.map(cat => {
          const count = items?.filter((i: any) => i.category === cat).length ?? 0;
          if (count === 0) return null;
          return (
            <Button key={cat} variant={filterCat === cat ? "default" : "outline"} size="sm" onClick={() => setFilterCat(cat)}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)} ({count})
            </Button>
          );
        })}
      </div>

      {/* Items List */}
      {isLoading ? (
        <div className="space-y-2 animate-pulse">{[1,2,3,4,5].map(i => <div key={i} className="h-14 bg-muted rounded" />)}</div>
      ) : filteredItems.length > 0 ? (
        <Card>
          <CardContent className="pt-2 pb-2 divide-y">
            {filteredItems.map((item: any) => (
              <div key={item.id} className="flex items-center gap-3 py-3">
                <button
                  onClick={() => handleToggle(item.id, item.isPacked)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                    item.isPacked ? "bg-primary border-primary" : "border-border hover:border-primary/50"
                  }`}
                >
                  {item.isPacked && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
                </button>
                <span className={`flex-1 text-sm ${item.isPacked ? "line-through text-muted-foreground" : ""}`}>
                  {item.name}
                </span>
                <Badge variant="secondary" className={`text-xs ${CATEGORY_COLORS[item.category] ?? ""}`}>
                  {item.category}
                </Badge>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(item.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Nothing to pack yet</p>
            <p className="text-sm mt-1">Add items manually or use AI suggestions.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
