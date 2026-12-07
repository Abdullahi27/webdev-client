"use client";

import { CourseEditingContext } from "../CourseEditingContext";

import {
  useContext,
  useEffect,
} from "react";

import {
  FaPlus,
  FaSearch,
} from "react-icons/fa";

import {
  useParams,
  useRouter,
} from "next/navigation";

import AssignmentItem from "./AssignmentItem";

import {
  useAssignmentsStore,
} from "../../../store/assignmentsStore";

import * as client from "../../client";

export default function Assignments() {
  const { cid } =
    useParams();

  const courseId =
    typeof cid === "string"
      ? cid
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

  const deleteAssignment =
    useAssignmentsStore(
      (state) =>
        state.deleteAssignment
    );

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

  const onDeleteAssignment =
    async (
      assignmentId:
        string
    ) => {
      await client
        .deleteAssignment(
          assignmentId
        );

      deleteAssignment(
        assignmentId
      );
    };

  const canEdit = useContext(CourseEditingContext);

  return (
    <div id="wd-assignments">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />

          <input
            placeholder="Search for Assignments"
            id="wd-search-assignment"
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
          />
        </div>

        {canEdit && <div className="flex gap-2">
          <button
            id="wd-add-assignment-group"
            type="button"
            className="inline-flex items-center gap-1 rounded border px-3 py-1.5 text-sm"
          >
            <FaPlus /> Group
          </button>

          <button
            id="wd-add-assignment"
            type="button"
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            onClick={() =>
              router.push(
                `/courses/${courseId}/assignments/new`
              )
            }
          >
            <FaPlus /> Assignment
          </button>
        </div>}
      </div>

      <h3
        id="wd-assignments-title"
        className="mb-3 flex items-center justify-between rounded bg-neutral-200 p-3 text-lg"
      >
        <span>
          ASSIGNMENTS 40% of Total
        </span>

        {canEdit && <button
          type="button"
          className="inline-flex items-center rounded border bg-white px-2 py-0.5 text-sm"
        >
          <FaPlus />
        </button>}
      </h3>

      <ul
        id="wd-assignment-list"
        className="m-0 list-none p-0"
      >
        {assignments.map(
          (assignment) => (
            <AssignmentItem
              key={
                assignment._id
              }
              cid={
                courseId
              }
              aid={
                assignment._id
              }
              title={
                assignment.title
              }
              details={`Multiple Modules | Not available until ${assignment.available} | Due ${assignment.due} | ${assignment.points} pts`}
              onDelete={canEdit ? () =>
                onDeleteAssignment(
                  assignment._id
                ) : undefined
              }
            />
          )
        )}
      </ul>
    </div>
  );
}