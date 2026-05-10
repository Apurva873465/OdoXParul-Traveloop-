import {
  useGetAdminStats, useListAdminUsers, useGetPopularCities,
  getGetAdminStatsQueryKey, getListAdminUsersQueryKey, getGetPopularCitiesQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Map, Globe, BarChart3, TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["hsl(15,70%,50%)", "hsl(35,80%,55%)", "hsl(180,40%,50%)", "hsl(150,40%,45%)", "hsl(330,30%,60%)"];

export function Admin() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats({
    query: { queryKey: getGetAdminStatsQueryKey() },
  });
  const { data: users, isLoading: usersLoading } = useListAdminUsers({
    query: { queryKey: getListAdminUsersQueryKey() },
  });
  const { data: popularCities } = useGetPopularCities({
    query: { queryKey: getGetPopularCitiesQueryKey() },
  });

  const statCards = [
    { label: "Total Users", value: (stats as any)?.totalUsers ?? 0, icon: Users },
    { label: "Total Trips", value: (stats as any)?.totalTrips ?? 0, icon: Map },
    { label: "Total Cities", value: (stats as any)?.totalCities ?? 0, icon: Globe },
    { label: "Trips This Month", value: (stats as any)?.tripsThisMonth ?? 0, icon: TrendingUp },
  ];

  const popularCityChartData = (popularCities as any[])?.slice(0, 8).map((c: any) => ({
    name: c.name,
    popularity: c.tripCount,
  })) ?? [];

  const usersByMonth = [
    { month: "Jan", users: 4 }, { month: "Feb", users: 7 }, { month: "Mar", users: 12 },
    { month: "Apr", users: 9 }, { month: "May", users: (stats as any)?.recentSignups ?? 0 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-serif font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and analytics.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsLoading ? "—" : value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Cities Chart */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" />Popular Cities</CardTitle></CardHeader>
          <CardContent>
            {popularCityChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={popularCityChartData} layout="vertical" margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={70} />
                  <Tooltip />
                  <Bar dataKey="popularity" name="Popularity" fill="hsl(15,70%,50%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-sm py-8 text-center">No data yet.</p>
            )}
          </CardContent>
        </Card>

        {/* User growth chart */}
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" />User Growth</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={usersByMonth} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="users" name="New Users" fill="hsl(35,80%,55%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Users table */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Users className="h-5 w-5 text-primary" />Registered Users</CardTitle></CardHeader>
        <CardContent>
          {usersLoading ? (
            <div className="space-y-2 animate-pulse">{[1,2,3].map(i => <div key={i} className="h-12 bg-muted rounded" />)}</div>
          ) : users && (users as any[]).length > 0 ? (
            <div className="divide-y">
              {(users as any[]).map((user: any) => (
                <div key={user.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                      {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {user.isAdmin && <Badge variant="secondary" className="text-xs">Admin</Badge>}
                    <span className="text-xs text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm py-4 text-center">No users yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
