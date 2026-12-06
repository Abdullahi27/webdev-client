"use client";

import { useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import type { DirectoryUser } from "../../../account/client";
import PeopleDetails from "./Details";

export default function PeopleTable({ users, onChange, onRemove }: {
  users: DirectoryUser[];
  onChange: (id: string, user?: DirectoryUser) => void;
  onRemove?: (id: string) => void;
}) {
  const [uid, setUid] = useState<string>();

  return (
    <div id="wd-people-table" className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            {["Name", "Login ID", "Section", "Role", "Email", "Last Activity", "Total Activity"].map((label) => (
              <th key={label} className="p-2">{label}</th>
            ))}
            {onRemove && <th className="p-2">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {users.map((person) => (
            <tr key={person._id} className="border-b border-neutral-200 odd:bg-neutral-50">
              <td className="wd-full-name p-2">
                <button type="button" className="flex items-center gap-2 text-left underline" onClick={() => setUid(person._id)}>
                  <FaUserCircle className="shrink-0 text-2xl text-neutral-500" />
                  <span>
                    <span className="wd-first-name">{person.firstName}</span>{" "}
                    <span className="wd-last-name">{person.lastName}</span>
                    {!person.firstName && !person.lastName && person.username}
                  </span>
                </button>
              </td>
              <td className="wd-login-id p-2">{person.loginId}</td>
              <td className="p-2">{person.section}</td>
              <td className="p-2">{person.role}</td>
              <td className="p-2">{person.email}</td>
              <td className="p-2">{person.lastActivity}</td>
              <td className="p-2">{person.totalActivity}</td>
              {onRemove && <td className="p-2">
                <button type="button" onClick={() => onRemove(person._id)} className="rounded bg-red-600 px-2 py-1 text-white">Remove</button>
              </td>}
            </tr>
          ))}
        </tbody>
      </table>
      {uid && <PeopleDetails key={uid} uid={uid} onClose={() => setUid(undefined)} onChange={(user) => onChange(uid, user)} />}
    </div>
  );
}
