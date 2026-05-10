import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, tripNotesTable } from "@workspace/db";
import {
  ListNotesParams,
  CreateNoteParams,
  CreateNoteBody,
  UpdateNoteParams,
  UpdateNoteBody,
  DeleteNoteParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function requireAuth(req: any, res: any): number | null {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return null;
  }
  return userId;
}

router.get("/trips/:tripId/notes", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = ListNotesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const notes = await db.select().from(tripNotesTable)
    .where(eq(tripNotesTable.tripId, params.data.tripId))
    .orderBy(tripNotesTable.createdAt);

  res.json(notes.map(n => ({ ...n, updatedAt: n.updatedAt?.toISOString() ?? n.createdAt.toISOString(), createdAt: n.createdAt.toISOString() })));
});

router.post("/trips/:tripId/notes", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = CreateNoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CreateNoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [note] = await db.insert(tripNotesTable).values({
    tripId: params.data.tripId,
    content: parsed.data.content,
    stopId: parsed.data.stopId ?? null,
    title: parsed.data.title ?? null,
  }).returning();

  res.status(201).json({ ...note, updatedAt: note.updatedAt?.toISOString() ?? note.createdAt.toISOString(), createdAt: note.createdAt.toISOString() });
});

router.patch("/notes/:noteId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = UpdateNoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateNoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [note] = await db.update(tripNotesTable).set(parsed.data)
    .where(eq(tripNotesTable.id, params.data.noteId))
    .returning();

  if (!note) {
    res.status(404).json({ error: "Note not found" });
    return;
  }

  res.json({ ...note, updatedAt: note.updatedAt?.toISOString() ?? note.createdAt.toISOString(), createdAt: note.createdAt.toISOString() });
});

router.delete("/notes/:noteId", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const params = DeleteNoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [note] = await db.delete(tripNotesTable).where(eq(tripNotesTable.id, params.data.noteId)).returning();
  if (!note) {
    res.status(404).json({ error: "Note not found" });
    return;
  }

  res.json({ message: "Note deleted" });
});

export default router;
