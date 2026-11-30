import type { Config } from "@netlify/functions";
import { desc } from "drizzle-orm";
import { db } from "../../db/index.js";
import { notes } from "../../db/schema.js";

const MAX_NAME_LENGTH = 100;

const listNotes = () =>
  db
    .select({ id: notes.id, name: notes.name, created_at: notes.createdAt })
    .from(notes)
    .orderBy(desc(notes.id));

export default async (req: Request) => {
  try {
    if (req.method === "GET") {
      return Response.json(await listNotes());
    }

    if (req.method === "POST") {
      let body: unknown;
      try {
        body = await req.json();
      } catch {
        return Response.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
      }

      const name = String((body as { name?: unknown })?.name ?? "").trim();
      if (!name) {
        return Response.json({ error: "Ism bo'sh bo'lishi mumkin emas" }, { status: 400 });
      }
      if (name.length > MAX_NAME_LENGTH) {
        return Response.json(
          { error: `Ism ${MAX_NAME_LENGTH} belgidan oshmasligi kerak` },
          { status: 400 },
        );
      }

      await db.insert(notes).values({ name });
      return Response.json(await listNotes(), { status: 201 });
    }

    return Response.json({ error: "Ruxsat etilmagan so'rov turi" }, { status: 405 });
  } catch (err) {
    console.error("API xatosi:", err);
    return Response.json({ error: "Server xatosi, keyinroq urinib ko'ring" }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/names",
};
