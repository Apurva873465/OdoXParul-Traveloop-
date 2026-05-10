import { useGetMe, useUpdateProfile, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Save, Globe, Compass } from "lucide-react";

const TRAVEL_STYLES = ["budget", "balanced", "comfort", "luxury"];
const LANGUAGES = ["en", "es", "fr", "de", "ja", "pt", "it", "zh"];
const LANGUAGE_NAMES: Record<string, string> = {
  en: "English", es: "Spanish", fr: "French", de: "German",
  ja: "Japanese", pt: "Portuguese", it: "Italian", zh: "Chinese",
};

export function Profile() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const updateProfile = useUpdateProfile();
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name: "", photo: "", travelStyle: "balanced", language: "en",
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name ?? "",
        photo: user.photo ?? "",
        travelStyle: user.travelStyle ?? "balanced",
        language: user.language ?? "en",
      });
    }
  }, [user]);

  const handleSave = () => {
    updateProfile.mutate({ data: form }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      },
    });
  };

  if (isLoading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-muted rounded w-1/3" /><div className="h-64 bg-muted rounded" /></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-serif font-bold">Profile</h1>
        <p className="text-muted-foreground">Manage your account and travel preferences.</p>
      </div>

      {/* Avatar */}
      <div className="flex items-center gap-5">
        <div className="w-20 h-20 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center">
          {form.photo ? (
            <img src={form.photo} alt={form.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl font-bold text-primary">{form.name?.charAt(0)?.toUpperCase() || "U"}</span>
          )}
        </div>
        <div>
          <p className="font-semibold text-lg">{user?.name}</p>
          <p className="text-muted-foreground text-sm">{user?.email}</p>
          {user?.isAdmin && (
            <span className="mt-1 text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">Admin</span>
          )}
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-5 w-5 text-primary" />Personal Info</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Display Name</Label>
            <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1" />
          </div>
          <div>
            <Label>Photo URL</Label>
            <Input placeholder="https://..." value={form.photo} onChange={e => setForm(f => ({ ...f, photo: e.target.value }))} className="mt-1" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Compass className="h-5 w-5 text-primary" />Travel Preferences</CardTitle></CardHeader>
        <CardContent className="space-y-4">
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
            <Label className="flex items-center gap-2"><Globe className="h-4 w-4" />Preferred Language</Label>
            <Select value={form.language} onValueChange={v => setForm(f => ({ ...f, language: v }))}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {LANGUAGES.map(l => <SelectItem key={l} value={l}>{LANGUAGE_NAMES[l]}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Button size="lg" onClick={handleSave} disabled={updateProfile.isPending} className="w-full">
        <Save className="h-4 w-4 mr-2" />
        {saved ? "Saved!" : updateProfile.isPending ? "Saving..." : "Save Changes"}
      </Button>
    </div>
  );
}
