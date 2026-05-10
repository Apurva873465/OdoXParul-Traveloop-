import { useParams, Link } from "wouter";
import {
  useGetTrip, useGetTripBudget, useUpdateTripBudget,
  getGetTripQueryKey, getGetTripBudgetQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, IndianRupee, TrendingUp, TrendingDown, Save } from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

const COLORS = ["hsl(15,70%,50%)", "hsl(35,80%,55%)", "hsl(180,40%,50%)", "hsl(150,40%,45%)", "hsl(330,30%,60%)"];
const COST_CATEGORIES = [
  { key: "transportCost", label: "Transport" },
  { key: "stayCost", label: "Accommodation" },
  { key: "activityCost", label: "Activities" },
  { key: "mealCost", label: "Food & Dining" },
  { key: "otherCost", label: "Other" },
];

export function TripBudget() {
  const params = useParams<{ id: string }>();
  const tripId = parseInt(params.id, 10);
  const queryClient = useQueryClient();

  const { data: trip } = useGetTrip(tripId, { query: { queryKey: getGetTripQueryKey(tripId), enabled: !!tripId } });
  const { data: budget, isLoading } = useGetTripBudget(tripId, { query: { queryKey: getGetTripBudgetQueryKey(tripId), enabled: !!tripId } });
  const updateBudget = useUpdateTripBudget();

  const [form, setForm] = useState<Record<string, string>>({
    totalBudget: "", transportCost: "", stayCost: "", activityCost: "", mealCost: "", otherCost: "",
  });

  useEffect(() => {
    if (budget) {
      setForm({
        totalBudget: budget.totalBudget != null ? String(budget.totalBudget) : "",
        transportCost: budget.transportCost != null ? String(budget.transportCost) : "",
        stayCost: budget.stayCost != null ? String(budget.stayCost) : "",
        activityCost: budget.activityCost != null ? String(budget.activityCost) : "",
        mealCost: budget.mealCost != null ? String(budget.mealCost) : "",
        otherCost: budget.otherCost != null ? String(budget.otherCost) : "",
      });
    }
  }, [budget]);

  const handleSave = () => {
    const data: any = {};
    Object.entries(form).forEach(([k, v]) => {
      if (v !== "") data[k] = Number(v);
    });
    updateBudget.mutate({ tripId, data }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTripBudgetQueryKey(tripId) }),
    });
  };

  const pieData = COST_CATEGORIES
    .map(({ key, label }) => ({ name: label, value: budget ? (budget as any)[key] ?? 0 : 0 }))
    .filter(d => d.value > 0);

  const barData = COST_CATEGORIES.map(({ key, label }) => ({
    category: label,
    amount: budget ? (budget as any)[key] ?? 0 : 0,
    budget: (budget?.totalBudget ?? 0) / COST_CATEGORIES.length,
  }));

  const estimatedTotal = budget?.estimatedTotal ?? 0;
  const totalBudget = budget?.totalBudget ?? 0;
  const isOver = budget?.isOverBudget ?? false;
  const remaining = totalBudget - estimatedTotal;

  if (isLoading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-muted rounded w-1/3" /><div className="h-64 bg-muted rounded" /></div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/trips/${tripId}`}><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-3xl font-serif font-bold">Budget</h1>
          <p className="text-muted-foreground">{trip?.name}</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-5 pb-5">
            <p className="text-sm text-muted-foreground">Total Budget</p>
            <p className="text-3xl font-bold mt-1">₹{Number(totalBudget).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5 pb-5">
            <p className="text-sm text-muted-foreground">Estimated Spend</p>
            <p className="text-3xl font-bold mt-1">₹{Number(estimatedTotal).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className={isOver ? "border-destructive/50 bg-destructive/5" : "border-green-500/30 bg-green-500/5"}>
          <CardContent className="pt-5 pb-5">
            <p className="text-sm text-muted-foreground">Remaining</p>
            <div className="flex items-center gap-2 mt-1">
              {isOver ? <TrendingDown className="h-6 w-6 text-destructive" /> : <TrendingUp className="h-6 w-6 text-green-600" />}
              <p className={`text-3xl font-bold ${isOver ? "text-destructive" : "text-green-600"}`}>
                {isOver ? "-" : ""}₹{Math.abs(remaining).toLocaleString()}
              </p>
            </div>
            {budget?.averageCostPerDay && (
              <p className="text-xs text-muted-foreground mt-1">₹{Number(budget.averageCostPerDay).toFixed(0)}/day avg</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Progress bar */}
      {totalBudget > 0 && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Budget utilization</span>
            <span>{Math.round((estimatedTotal / totalBudget) * 100)}%</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${isOver ? "bg-destructive" : "bg-primary"}`}
              style={{ width: `${Math.min(100, (estimatedTotal / totalBudget) * 100)}%` }}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input form */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><IndianRupee className="h-5 w-5 text-primary" />Set Costs</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Total Budget (INR)</Label>
              <Input type="number" placeholder="0" value={form.totalBudget} onChange={e => setForm(f => ({ ...f, totalBudget: e.target.value }))} className="mt-1" />
            </div>
            <div className="border-t pt-4 space-y-3">
              <p className="text-sm font-medium text-muted-foreground">Breakdown</p>
              {COST_CATEGORIES.map(({ key, label }) => (
                <div key={key}>
                  <Label className="text-sm">{label}</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="mt-1"
                  />
                </div>
              ))}
            </div>
            <Button className="w-full" onClick={handleSave} disabled={updateBudget.isPending}>
              <Save className="h-4 w-4 mr-2" />
              {updateBudget.isPending ? "Saving..." : "Save Budget"}
            </Button>
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="space-y-4">
          {pieData.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Spending Breakdown</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v: any) => `₹${Number(v).toLocaleString()}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle className="text-base">Category Costs</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: any) => `₹${Number(v).toLocaleString()}`} />
                  <Bar dataKey="amount" name="Estimated" fill="hsl(15,70%,50%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
