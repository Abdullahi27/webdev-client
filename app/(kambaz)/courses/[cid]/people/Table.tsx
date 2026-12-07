"use client";

import { useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import type { DirectoryUser } from "../../../account/client";
import PeopleDetails from "./Details";

export default function PeopleTable({ users, onChange }: {
  users: DirectoryUser[];
  onChange?: (id: string, user?: DirectoryUser) => void;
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
          </tr>
        </thead>
        <tbody>
          {users.map((person) => (
            <tr key={person._id} className="border-b border-neutral-200 odd:bg-neutral-50">
              <td className="wd-full-name p-2">
                {onChange ? (
                  <button type="button" className="flex items-center gap-2 text-left underline" onClick={() => setUid(person._id)}>
                    <PersonName person={person} />
                  </button>
                ) : <span className="flex items-center gap-2"><PersonName person={person} /></span>}
              </td>
              <td className="wd-login-id p-2">{person.loginId}</td>
              <td className="p-2">{person.section}</td>
              <td className="p-2">{person.role}</td>
              <td className="p-2">{person.email}</td>
              <td className="p-2">{person.lastActivity}</td>
              <td className="p-2">{person.totalActivity}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {uid && onChange && <PeopleDetails key={uid} uid={uid} onClose={() => setUid(undefined)} onChange={(user) => onChange(uid, user)} />}
    </div>
  );
}


function PersonName({ person }: { person: DirectoryUser }) {
  return <>
    <FaUserCircle className="shrink-0 text-2xl text-neutral-500" />
    <span>
      <span className="wd-first-name">{person.firstName}</span>{" "}
      <span className="wd-last-name">{person.lastName}</span>
      {!person.firstName && !person.lastName && person.username}
    </span>
  </>;
}
