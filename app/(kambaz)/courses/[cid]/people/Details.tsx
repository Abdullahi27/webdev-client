"use client";

import { useEffect, useState } from "react";
import { FaCheck, FaPencil, FaXmark } from "react-icons/fa6";
import { deleteUser, findUserById, updateUser, type DirectoryUser } from "../../../account/client";

export const peopleRoles = ["STUDENT", "TA", "FACULTY", "ADMIN", "USER"];

export default function PeopleDetails({ uid, onClose, onChange }: {
  uid: string;
  onClose: () => void;
  onChange: (user?: DirectoryUser) => void;
}) {
  const [user, setUser] = useState<DirectoryUser>();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    findUserById(uid, controller.signal).then(setUser, () => {
      if (!controller.signal.aborted) setError("Could not load user details.");
    });
    return () => controller.abort();
  }, [uid]);

  async function run(action: () => Promise<DirectoryUser | undefined>) {
    setError("");
    setBusy(true);
    try {
      onChange(await action());
      onClose();
    } catch {
      setError("Could not save the change.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside role="dialog" aria-label="People Details" className="wd-people-details fixed inset-y-0 right-0 z-30 w-full max-w-sm overflow-y-auto bg-white p-4 shadow-xl">
      <button type="button" aria-label="Close details" className="wd-close-details float-right p-2" disabled={busy} onClick={onClose}>
        <FaXmark />
      </button>
      <h3 className="mb-4 text-lg font-semibold">People Details</h3>
      {error && <p role="alert">{error}</p>}
      {!user && !error && <p>Loading user…</p>}
      {user && (
        <form className="space-y-3" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const [firstName, ...last] = String(data.get("name")).trim().split(/\s+/);
          if (!firstName) return;
          void run(() => updateUser({
            _id: uid,
            firstName,
            lastName: last.join(" "),
            email: String(data.get("email")),
            role: String(data.get("role")),
          }));
        }}>
          {editing ? (
            <>
              <label className="block">Name
                <input autoFocus required name="name" className="wd-edit-name block w-full rounded border px-2 py-1"
                  defaultValue={[user.firstName, user.lastName].filter(Boolean).join(" ")} />
              </label>
              <label className="block">Email
                <input type="email" name="email" className="block w-full rounded border px-2 py-1" defaultValue={user.email} />
              </label>
              <label className="block">Role
                <select name="role" className="block rounded border px-2 py-1" defaultValue={user.role || "STUDENT"}>
                  {peopleRoles.map((role) => <option key={role}>{role}</option>)}
                </select>
              </label>
            </>
          ) : (
            <>
              <button type="button" className="wd-name text-left font-semibold" onClick={() => setEditing(true)}>
                {[user.firstName, user.lastName].filter(Boolean).join(" ") || user.username}
              </button>
              <button type="button" aria-label="Edit person" className="wd-edit ms-2 p-1" onClick={() => setEditing(true)}>
                <FaPencil />
              </button>
              <p>Email <span>{user.email}</span></p>
              <p>Role <span className="wd-roles">{user.role}</span></p>
              <p>Login ID <span className="wd-login-id">{user.loginId}</span></p>
              <p>Section <span className="wd-section">{user.section}</span></p>
              <p>Total Activity <span className="wd-total-activity">{user.totalActivity}</span></p>
            </>
          )}
          <div className="flex gap-2">
            {editing && <button type="submit" className="wd-save rounded border px-2" disabled={busy}><FaCheck className="inline" /> Save</button>}
            <button type="button" className="wd-cancel rounded border px-2" disabled={busy} onClick={onClose}>Cancel</button>
            <button type="button" className="wd-delete rounded border px-2" disabled={busy} onClick={() => {
              if (window.confirm(`Delete ${user.username}?`)) void run(async () => {
                await deleteUser(uid);
                return undefined;
              });
            }}>Delete</button>
          </div>
        </form>
      )}
    </aside>
  );
}
