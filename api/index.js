import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

let tableReady;
function ensureTable() {
  if (!tableReady) {
    tableReady = env.DB.prepare(`CREATE TABLE IF NOT EXISTS homework (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0
    )`).run();
  }
  return tableReady;
}

app.get("/api/items", async (req, res) => {
  await ensureTable();
  const { results } = await env.DB.prepare("SELECT * FROM homework ORDER BY id").all();
  res.json(results);
});

app.post("/api/items", async (req, res) => {
  await ensureTable();
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (!title) return res.status(400).json({ error: "title is required" });
  const item = await env.DB.prepare("INSERT INTO homework (title) VALUES (?) RETURNING *")
    .bind(title)
    .first();
  res.status(201).json(item);
});

app.put("/api/items/:id", async (req, res) => {
  await ensureTable();
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ error: "not found" });
  const current = await env.DB.prepare("SELECT * FROM homework WHERE id = ?").bind(id).first();
  if (!current) return res.status(404).json({ error: "not found" });
  let title = current.title;
  let done = current.done;
  if (req.body?.title !== undefined) {
    title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    if (!title) return res.status(400).json({ error: "title is required" });
  }
  if (typeof req.body?.done === "boolean") done = req.body.done ? 1 : 0;
  const item = await env.DB.prepare("UPDATE homework SET title = ?, done = ? WHERE id = ? RETURNING *")
    .bind(title, done, id)
    .first();
  res.json(item);
});

app.delete("/api/items/:id", async (req, res) => {
  await ensureTable();
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ error: "not found" });
  const item = await env.DB.prepare("DELETE FROM homework WHERE id = ? RETURNING *").bind(id).first();
  if (!item) return res.status(404).json({ error: "not found" });
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
