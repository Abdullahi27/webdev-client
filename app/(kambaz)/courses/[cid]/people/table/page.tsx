"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PeopleTable from "../Table";

import { createUser, type DirectoryUser } from "../../../../account/client";
import * as client from "../../../client";

import {
  emptyUser,
  useAccountContext,
  type User,
} from "../../../../account/AccountContext";

import {
  useEnrollmentsStore,
} from "../../../../store/enrollmentsStore";

export default function CoursePeople() {
  const { cid } = useParams();

  const courseId =
    typeof cid === "string"
      ? cid
      : "";

  const [people, setPeople] = useState<DirectoryUser[]>([]);
  const { currentUser, setCurrentUser } = useAccountContext();
  const [user, setUser] = useState({ ...emptyUser });
  const [error, setError] = useState("");
  const enroll = useEnrollmentsStore((state) => state.enroll);
  const unenroll = useEnrollmentsStore((state) => state.unenroll);

  useEffect(() => {
    const controller = new AbortController();
    client.findUsersForCourse(courseId, controller.signal).then(setPeople, () => {
      if (!controller.signal.aborted) setError("Could not load the course roster.");
    });
    return () => controller.abort();
  }, [courseId]);

  const addUser = async () => {
    if (!user.firstName.trim() || !user.lastName.trim()) return;
    setError("");
    try {
      const created = await createUser({
        username: user.loginId.trim() || crypto.randomUUID(),
        password: crypto.randomUUID(),
        loginId: user.loginId,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      });
      const enrollment = await client.enrollIntoCourse(created._id, courseId);
      enroll(enrollment);
      setPeople(await client.findUsersForCourse(courseId));
      setUser({ ...emptyUser });
    } catch {
      setError("Could not add the person to this course.");
    }
  };

  const removeUser = async (userId: string) => {
    setError("");
    try {
      await client.unenrollFromCourse(userId, courseId);
      unenroll(userId, courseId);
      setPeople((entries) => entries.filter((entry) => entry._id !== userId));
    } catch {
      setError("Could not remove the person from this course.");
    }
  };

  return (
    <div>
      <h2 className="mb-3 text-xl font-semibold">
        People
      </h2>

      <div className="mb-4 flex flex-wrap gap-2">
        <input
          placeholder="First Name"
          value={user.firstName}
          onChange={(e) =>
            setUser({
              ...user,
              firstName:
                e.target.value,
            })
          }
          className="rounded border border-neutral-300 px-3 py-1.5"
          id="wd-people-first-name"
        />

        <input
          placeholder="Last Name"
          value={user.lastName}
          onChange={(e) =>
            setUser({
              ...user,
              lastName:
                e.target.value,
            })
          }
          className="rounded border border-neutral-300 px-3 py-1.5"
          id="wd-people-last-name"
        />

        <input
          placeholder="Login ID"
          value={user.loginId}
          onChange={(e) =>
            setUser({
              ...user,
              loginId:
                e.target.value,
            })
          }
          className="rounded border border-neutral-300 px-3 py-1.5"
          id="wd-people-login-id"
        />

        <select
          value={user.role}
          onChange={(e) =>
            setUser({
              ...user,
              role:
                e.target.value as User["role"],
            })
          }
          className="rounded border border-neutral-300 px-3 py-1.5"
          id="wd-people-role"
        >
          <option value="USER">
            User
          </option>

          <option value="ADMIN">
            Admin
          </option>

          <option value="FACULTY">
            Faculty
          </option>

          <option value="STUDENT">
            Student
          </option>
        </select>

        <button
          type="button"
          onClick={addUser}
          id="wd-add-person"
          className="rounded bg-red-600 px-3 py-1.5 font-medium text-white"
        >
          Add Person
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      <PeopleTable users={people} onRemove={removeUser} onChange={(id, updatedUser) => {
        setPeople((entries) => updatedUser
          ? entries.map((entry) => entry._id === id ? updatedUser : entry)
          : entries.filter((entry) => entry._id !== id));
        if (currentUser?._id === id) {
          setCurrentUser(updatedUser ? { ...currentUser, ...updatedUser } : null);
        }
      }} />
    </div>
  );
}
