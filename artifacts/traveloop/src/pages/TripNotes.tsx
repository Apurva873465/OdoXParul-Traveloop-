import { useParams, Link } from "wouter";
import {
  useGetTrip, useListNotes, useCreateNote, useUpdateNote, useDeleteNote,
  getGetTripQueryKey, getListNotesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Plus, Trash2, Edit2, FileText, Save, X } from "lucide-react";
import { format } from "date-fns";

export function TripNotes() {
  const params = useParams<{ id: string }>();
  const tripId = parseInt(params.id, 10);
  const queryClient = useQueryClient();
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const { data: trip } = useGetTrip(tripId, { query: { queryKey: getGetTripQueryKey(tripId), enabled: !!tripId } });
  const { data: notes, isLoading } = useListNotes(tripId, { query: { queryKey: getListNotesQueryKey(tripId), enabled: !!tripId } });
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListNotesQueryKey(tripId) });

  const handleCreate = () => {
    if (!newContent.trim()) return;
    createNote.mutate({ tripId, data: { content: newContent, title: newTitle || undefined } }, {
      onSuccess: () => { setNewTitle(""); setNewContent(""); setShowAdd(false); invalidate(); },
    });
  };

  const handleEdit = (note: any) => {
    setEditingId(note.id);
    setEditTitle(note.title ?? "");
    setEditContent(note.content);
  };

  const handleUpdate = (noteId: number) => {
    updateNote.mutate({ noteId, data: { content: editContent, title: editTitle || undefined } }, {
      onSuccess: () => { setEditingId(null); invalidate(); },
    });
  };

  const handleDelete = (noteId: number) => {
    deleteNote.mutate({ noteId }, { onSuccess: invalidate });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/trips/${tripId}`}><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <h1 className="text-3xl font-serif font-bold">Notes</h1>
            <p className="text-muted-foreground">{trip?.name}</p>
          </div>
        </div>
        <Button onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4 mr-2" />New Note
        </Button>
      </div>

      {/* Add Note Form */}
      {showAdd && (
        <Card className="border-primary/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">New Note</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Title (optional)" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
            <Textarea
              placeholder="Write your note..."
              rows={4}
              value={newContent}
              onChange={e => setNewContent(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={handleCreate} disabled={createNote.isPending || !newContent.trim()}>
                <Save className="h-4 w-4 mr-2" />
                {createNote.isPending ? "Saving..." : "Save Note"}
              </Button>
              <Button variant="ghost" onClick={() => setShowAdd(false)}>
                <X className="h-4 w-4 mr-2" />Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes List */}
      {isLoading ? (
        <div className="space-y-4 animate-pulse">{[1,2,3].map(i => <div key={i} className="h-36 bg-muted rounded" />)}</div>
      ) : notes && notes.length > 0 ? (
        <div className="space-y-4">
          {notes.map((note: any) => (
            <Card key={note.id} className="hover-elevate">
              <CardContent className="pt-5">
                {editingId === note.id ? (
                  <div className="space-y-3">
                    <Input value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Title" />
                    <Textarea value={editContent} onChange={e => setEditContent(e.target.value)} rows={4} />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleUpdate(note.id)} disabled={updateNote.isPending}>
                        <Save className="h-3.5 w-3.5 mr-1" />Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        <X className="h-3.5 w-3.5 mr-1" />Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {note.title && <h3 className="font-semibold text-base mb-1">{note.title}</h3>}
                        <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">{note.content}</p>
                        <p className="text-xs text-muted-foreground/60 mt-3">
                          {format(new Date(note.createdAt), "MMM d, yyyy 'at' h:mm a")}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(note)}>
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(note.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No notes yet</p>
            <p className="text-sm mt-1">Capture ideas, reminders, and memories from your trip.</p>
            <Button className="mt-4" onClick={() => setShowAdd(true)}>
              <Plus className="h-4 w-4 mr-2" />Add First Note
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
