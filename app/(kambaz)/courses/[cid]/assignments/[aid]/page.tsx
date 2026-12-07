"use client";

import { CourseEditingContext } from "../../CourseEditingContext";

import {
  useContext,
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  emptyAssignment,
  useAssignmentsStore,
  type Assignment,
} from "../../../../store/assignmentsStore";

import * as client from "../../../client";

export default function AssignmentEditor() {
  const {
    cid,
    aid,
  } = useParams();

  const courseId =
    typeof cid === "string"
      ? cid
      : "";

  const assignmentId =
    typeof aid === "string"
      ? aid
      : "";

  const router =
    useRouter();

  const assignments =
    useAssignmentsStore(
      (state) =>
        state.assignments
    );

  const setAssignments =
    useAssignmentsStore(
      (state) =>
        state.setAssignments
    );

  const addAssignment =
    useAssignmentsStore(
      (state) =>
        state.addAssignment
    );

  const updateAssignment =
    useAssignmentsStore(
      (state) =>
        state.updateAssignment
    );

  const [draft, setAssignment] = useState<Assignment>();
  const assignment = draft?.course === courseId && draft._id === assignmentId
    ? draft
    : assignments.find((item) => item._id === assignmentId && item.course === courseId)
      ?? { ...emptyAssignment, course: courseId };

  useEffect(() => {
    const load =
      async () => {
        if (!courseId) {
          return;
        }

        const courseAssignments =
          await client
            .findAssignmentsForCourse(
              courseId
            );

        setAssignments(
          courseAssignments
        );
      };

    load();
  }, [
    courseId,
    setAssignments,
  ]);

  const save =
    async () => {
      if (
        assignmentId ===
        "new"
      ) {
        const created =
          await client
            .createAssignmentForCourse(
              courseId,
              assignment
            );

        addAssignment(
          created
        );
      } else {
        const saved =
          await client
            .updateAssignment(
              assignment
            );

        updateAssignment(
          saved
        );
      }

      router.push(
        `/courses/${courseId}/assignments`
      );
    };

  const canEdit = useContext(CourseEditingContext);
  const cancel = () => {
    router.push(
      `/courses/${courseId}/assignments`
    );
  };

  if (!canEdit) {
    if (assignmentId === "new") return <p>Faculty access required.</p>;
    return <article className="space-y-2">
      <h1 className="text-2xl font-semibold">{assignment.title}</h1>
      <p className="whitespace-pre-wrap">{assignment.description}</p>
      <p>{assignment.points} pts</p>
      <p>Due {assignment.due || "—"}</p>
    </article>;
  }

  return (
    <div
      id="wd-assignment-editor"
      className="max-w-2xl"
    >
      <h2>
        {assignmentId ===
        "new"
          ? "New Assignment"
          : "Edit Assignment"}
      </h2>

      <label
        htmlFor="wd-assignment-name"
        className="mb-1 block font-medium"
      >
        Assignment Name
      </label>

      <input
        id="wd-assignment-name"
        className="mb-3 block w-full rounded border border-neutral-300 px-3 py-2"
        value={
          assignment.title
        }
        onChange={(e) =>
          setAssignment({
            ...assignment,
            title:
              e.target.value,
          })
        }
      />

      <label
        htmlFor="wd-assignment-description"
        className="mb-1 block font-medium"
      >
        Description
      </label>

      <textarea
        id="wd-assignment-description"
        className="mb-3 block w-full rounded border border-neutral-300 px-3 py-2"
        rows={5}
        value={
          assignment.description
        }
        onChange={(e) =>
          setAssignment({
            ...assignment,
            description:
              e.target.value,
          })
        }
      />

      <label
        htmlFor="wd-assignment-points"
        className="mb-1 block font-medium"
      >
        Points
      </label>

      <input
        id="wd-assignment-points"
        type="number"
        className="mb-3 block w-full rounded border border-neutral-300 px-3 py-2"
        value={
          assignment.points
        }
        onChange={(e) =>
          setAssignment({
            ...assignment,
            points:
              Number(
                e.target.value
              ),
          })
        }
      />

      <label
        htmlFor="wd-assignment-due-date"
        className="mb-1 block font-medium"
      >
        Due Date
      </label>

      <input
        id="wd-assignment-due-date"
        type="date"
        className="mb-3 block w-full rounded border border-neutral-300 px-3 py-2"
        value={
          assignment.due
        }
        onChange={(e) =>
          setAssignment({
            ...assignment,
            due:
              e.target.value,
          })
        }
      />

      <label
        htmlFor="wd-assignment-available-from"
        className="mb-1 block font-medium"
      >
        Available From
      </label>

      <input
        id="wd-assignment-available-from"
        type="date"
        className="mb-3 block w-full rounded border border-neutral-300 px-3 py-2"
        value={
          assignment.available
        }
        onChange={(e) =>
          setAssignment({
            ...assignment,
            available:
              e.target.value,
          })
        }
      />

      <label
        htmlFor="wd-assignment-available-until"
        className="mb-1 block font-medium"
      >
        Available Until
      </label>

      <input
        id="wd-assignment-available-until"
        type="date"
        className="mb-4 block w-full rounded border border-neutral-300 px-3 py-2"
        value={
          assignment.until ??
          ""
        }
        onChange={(e) =>
          setAssignment({
            ...assignment,
            until:
              e.target.value,
          })
        }
      />

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={
            cancel
          }
          id="wd-assignment-cancel"
          className="rounded border border-neutral-300 bg-white px-4 py-2"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={
            save
          }
          id="wd-assignment-save"
          className="rounded bg-red-600 px-4 py-2 font-medium text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}