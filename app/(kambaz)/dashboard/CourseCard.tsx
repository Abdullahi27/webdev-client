import Link from "next/link";
import Image from "next/image";

import {
  type Course,
} from "../store/coursesStore";

import {
  useAccountContext,
} from "../account/AccountContext";

import {
  useEnrollmentsStore,
} from "../store/enrollmentsStore";

import * as client from "../courses/client";

export default function CourseCard({
  course,
  onEdit,
  onDelete,
  onEnrollmentChange,
}: {
  course: Course;
  onEdit: () => void;
  onDelete: () => void;
  onEnrollmentChange: () => void;
}) {
  const {
    currentUser,
  } = useAccountContext();

  const enrollments =
    useEnrollmentsStore(
      (state) =>
        state.enrollments
    );

  const enroll =
    useEnrollmentsStore(
      (state) =>
        state.enroll
    );

  const unenroll =
    useEnrollmentsStore(
      (state) =>
        state.unenroll
    );

  const enrolled =
    currentUser
      ? enrollments.some(
          (enrollment) =>
            enrollment.user ===
              currentUser._id &&
            enrollment.course ===
              course._id
        )
      : false;

  const onEnroll =
    async () => {
      if (!currentUser) {
        return;
      }

      const enrollment =
        await client
          .enrollIntoCourse(
            currentUser._id,
            course._id
          );

      enroll(
        enrollment
      );
      onEnrollmentChange();
    };

  const onUnenroll =
    async () => {
      if (!currentUser) {
        return;
      }

      await client
        .unenrollFromCourse(
          currentUser._id,
          course._id
        );

      unenroll(
        currentUser._id,
        course._id
      );
      onEnrollmentChange();
    };

  const image = course.image === "/images/reactjs.jpg" ? "/images/reactjs.png"
    : course.image === "/images/nodejs.jpg" ? "/images/nodejs.jpeg"
    : course.image || "/images/reactjs.png";

  return (
    <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      <Link
        href={`/courses/${course._id}/home`}
        onClick={(event) => {
          if (!enrolled && currentUser?._id !== course.createdBy) event.preventDefault();
        }}
        className="wd-dashboard-course-link block text-neutral-900 no-underline"
      >
        <Image
          src={image}
          width={300}
          height={160}
          alt={course.name}
          className="h-40 w-full object-cover"
        />

        <div className="p-4">
          <h5 className="wd-dashboard-course-title m-0 mb-2 truncate whitespace-nowrap text-lg font-semibold">
            {course.name}
          </h5>

          <p className="wd-dashboard-course-description m-0 mb-3 h-[100px] overflow-hidden text-sm text-neutral-600">
            {course.description}
          </p>

          <span className="inline-flex items-center justify-center rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white">
            Go
          </span>
        </div>
      </Link>
      <div className="flex flex-wrap gap-2 px-4 pb-4">
          {currentUser?.role === "FACULTY" && currentUser._id === course.createdBy && <>
          <button
            type="button"
            id="wd-edit-course-click"
            className="ms-2 inline-flex items-center justify-center rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
            onClick={(event) => {
              event.preventDefault();
              onEdit();
            }}
          >
            Edit
          </button>

          <button
            type="button"
            id="wd-delete-course-click"
            className="ms-2 inline-flex items-center justify-center rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            onClick={(event) => {
              event.preventDefault();
              onDelete();
            }}
          >
            Delete
          </button>

          </>}
          {currentUser?.role === "STUDENT" &&
            (enrolled ? (
              <button
                type="button"
                id="wd-unenroll-course-click"
                className="mt-2 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
                onClick={async (
                  event
                ) => {
                  event.preventDefault();

                  await onUnenroll();
                }}
              >
                Unenroll
              </button>
            ) : (
              <button
                type="button"
                id="wd-enroll-course-click"
                className="mt-2 rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
                onClick={async (
                  event
                ) => {
                  event.preventDefault();

                  await onEnroll();
                }}
              >
                Enroll
              </button>
            ))}
      </div>
    </div>
  );
}