"use client";

import { useState } from "react";
import * as api from "./client";

const button = "rounded border px-2";

export default function Todos() {
  const [items, setItems] = useState<api.Todo[]>([]);
  const [title, setTitle] = useState("");
  const [completedOnly, setCompletedOnly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function refresh(filter: boolean, change?: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      if (change) await change();
      setItems(await api.findTodos(filter));
      setCompletedOnly(filter);
    } catch {
      setError("Could not complete the todo request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2 className="text-xl font-semibold">Lab 6 todos</h2>
      <form className="flex flex-wrap gap-2" onSubmit={(event) => {
        event.preventDefault();
        if (!title.trim()) return;
        void refresh(false, async () => {
          await api.createTodo(title.trim());
          setTitle("");
        });
      }}>
        <button className={button} type="button" disabled={busy} onClick={() => refresh(false)}>Find all</button>
        <button className={button} type="button" disabled={busy} onClick={() => refresh(true)}>Find completed</button>
        <input className="rounded border px-2" aria-label="New todo title" value={title} onChange={(event) => setTitle(event.target.value)} />
        <button className={button} disabled={busy || !title.trim()}>Create</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <ul className="mt-2 space-y-2">
        {items.map((todo) => (
          <li key={todo._id}>
            <form className="flex flex-wrap gap-2" onSubmit={(event) => {
              event.preventDefault();
              const nextTitle = String(new FormData(event.currentTarget).get("title")).trim();
              if (nextTitle) void refresh(completedOnly, () => api.updateTodo({ ...todo, title: nextTitle }));
            }}>
              <input type="checkbox" aria-label={`Complete ${todo.title}`} checked={todo.completed} disabled={busy}
                onChange={(event) => {
                  const completed = event.target.checked;
                  void refresh(completedOnly, () => api.updateTodo({ ...todo, completed }));
                }} />
              <input className="rounded border px-2" aria-label="Todo title" name="title" key={todo.title} defaultValue={todo.title} required />
              <button className={button} disabled={busy}>Save</button>
              <button className={button} type="button" disabled={busy}
                onClick={() => refresh(completedOnly, () => api.deleteTodo(todo._id))}>Delete</button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
