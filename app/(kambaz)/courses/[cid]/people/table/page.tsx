"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { DirectoryUser } from "../../../../account/client";
import { findUsersForCourse } from "../../../client";
import PeopleTable from "../Table";

export default function CoursePeople() {
  const { cid } = useParams<{ cid: string }>();
  const [people, setPeople] = useState<DirectoryUser[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    findUsersForCourse(cid, controller.signal).then(setPeople, () => {
      if (!controller.signal.aborted) setError("Could not load the course roster.");
    });
    return () => controller.abort();
  }, [cid]);

  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">People</h2>
      {error && <p role="alert">{error}</p>}
      <PeopleTable users={people} />
    </section>
  );
}
