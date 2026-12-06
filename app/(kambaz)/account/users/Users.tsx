"use client";

import { useEffect, useState } from "react";
import * as api from "../client";
import PeopleTable from "../../courses/[cid]/people/Table";
import { peopleRoles } from "../../courses/[cid]/people/Details";

const control = "rounded border px-2";

export default function Users({ onChange }: {
  onChange?: (id: string, user?: api.DirectoryUser) => void;
}) {
  const [users, setUsers] = useState<api.DirectoryUser[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [revision, setRevision] = useState(0);
  const [queryError, setQueryError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api.findUsers({ role, name: name.trim() }, controller.signal).then((data) => {
      setUsers(data);
      setQueryError("");
    }, () => {
      if (!controller.signal.aborted) setQueryError("Could not load users.");
    });
    return () => controller.abort();
  }, [role, name, revision]);

  async function create(data: FormData) {
    setBusy(true);
    setActionError("");
    try {
      await api.createUser({
        username: String(data.get("username")),
        password: String(data.get("password")),
        firstName: String(data.get("firstName")),
        lastName: String(data.get("lastName")),
        email: String(data.get("email")),
        role: String(data.get("role")),
      });
      setCreating(false);
      setRevision((value) => value + 1);
    } catch {
      setActionError("Could not create the user.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="wd-account-users" className="space-y-2">
      <h2 className="text-xl font-semibold">Users</h2>
      <div className="flex flex-wrap gap-2">
        <input className={`wd-filter-by-name ${control}`} placeholder="Search people" aria-label="Name filter" value={name}
          onChange={(event) => setName(event.target.value)} />
        <select className={`wd-select-role ${control}`} aria-label="Role filter" value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="">All roles</option>
          {peopleRoles.map((value) => <option key={value}>{value}</option>)}
        </select>
        <button type="button" className={`wd-add-people ${control}`} disabled={busy} onClick={() => setCreating(true)}>+ Users</button>
      </div>
      {queryError && <p role="alert">{queryError}</p>}
      {actionError && <p role="alert">{actionError}</p>}
      {creating && (
        <form aria-label="Create user" className="grid max-w-md gap-2 rounded border p-3" onSubmit={(event) => {
          event.preventDefault();
          void create(new FormData(event.currentTarget));
        }}>
          <h3 className="font-semibold">Create user</h3>
          <label>Username <input className={control} name="username" required /></label>
          <label>Password <input className={control} type="password" name="password" autoComplete="new-password" required /></label>
          <label>First name <input className={control} name="firstName" /></label>
          <label>Last name <input className={control} name="lastName" /></label>
          <label>Email <input className={control} type="email" name="email" /></label>
          <label>Role <select className={control} name="role" defaultValue="STUDENT">
            {peopleRoles.map((value) => <option key={value}>{value}</option>)}
          </select></label>
          <div className="flex gap-2">
            <button className={control} disabled={busy}>Save</button>
            <button className={control} type="button" disabled={busy} onClick={() => setCreating(false)}>Cancel</button>
          </div>
        </form>
      )}
      <PeopleTable users={users} onChange={(id, user) => {
        onChange?.(id, user);
        setRevision((value) => value + 1);
      }} />
    </section>
  );
}
