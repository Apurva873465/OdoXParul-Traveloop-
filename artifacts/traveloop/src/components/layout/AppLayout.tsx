import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { Compass, Map, Home, User as UserIcon, LogOut, Settings, Plus, Sparkles, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [location] = useLocation();
  const logout = useLogout();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
        window.location.href = "/";
      }
    });
  };

  const navItems = [
    { icon: Home, label: "Dashboard", href: "/dashboard" },
    { icon: Map, label: "My Trips", href: "/trips" },
    { icon: Sparkles, label: "AI Generator", href: "/ai/generator" },
    { icon: Compass, label: "AI Assistant", href: "/ai/chat" },
    { icon: MapPin, label: "Cities", href: "/cities" },
    { icon: Search, label: "Activities", href: "/activities" },
  ];

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Sidebar */}
      <div className="w-64 bg-sidebar border-r flex flex-col fixed inset-y-0 z-10">
        <div className="p-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-serif text-2xl font-bold text-primary">
            <Compass className="w-8 h-8" />
            Traveloop
          </Link>
        </div>
        
        <div className="px-4 pb-4">
          <Button asChild className="w-full justify-start gap-2 shadow-sm">
            <Link href="/trips/new">
              <Plus className="w-4 h-4" />
              Plan New Trip
            </Link>
          </Button>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium ${
                location.startsWith(item.href) 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
          
          {user?.isAdmin && (
            <Link 
              href="/admin"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium ${
                location.startsWith("/admin") 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              <Settings className="w-4 h-4" />
              Admin
            </Link>
          )}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <Link 
            href="/profile"
            className="flex items-center gap-3 px-3 py-2 mb-2 rounded-md hover:bg-sidebar-accent/50 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </Link>
          <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 ml-64 min-h-[100dvh] flex flex-col">
        <div className="flex-1 p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
