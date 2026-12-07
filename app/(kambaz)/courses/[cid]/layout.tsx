"use client";

import {
  ReactNode,
  useEffect,
  useState,
} from "react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  FaAlignJustify,
} from "react-icons/fa6";

import { CourseEditingContext } from "./CourseEditingContext";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";

import { type Course } from "../../store/coursesStore";
import { findCourse } from "../client";

import {
  useAccountContext,
} from "../../account/AccountContext";

export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();

  const router = useRouter();

  const courseId =
    typeof cid === "string"
      ? cid
      : "";

  const { currentUser } = useAccountContext();
  const userId = currentUser?._id;
  const requestKey = JSON.stringify([courseId, userId]);
  const [access, setAccess] = useState<{ key: string; course?: Course; error?: string }>();
  const [showCourseNav, setShowCourseNav] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        if (!userId) {
          router.replace("/account/signin");
          return;
        }
        const course = await findCourse(courseId, controller.signal);
        if (controller.signal.aborted) return;
        setAccess({ key: requestKey, course });
      } catch {
        if (!controller.signal.aborted) {
          setAccess({ key: requestKey, error: "Could not load this course." });
        }
      }
    }
    void load();
    return () => controller.abort();
  }, [courseId, userId, router, requestKey]);

  if (access?.key !== requestKey) return <p>Loading course…</p>;
  if (access.error) return <p role="alert">{access.error}</p>;
  const course = access.course;

  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <button
          type="button"
          aria-label="Toggle course navigation"
          aria-expanded={showCourseNav}
          className="me-4 inline-flex align-middle"
          onClick={() => setShowCourseNav(!showCourseNav)}
        >
          <FaAlignJustify className="text-xl" aria-hidden />
        </button>

        <Breadcrumb
          course={course}
        />
      </h2>

      <hr className="my-3" />

      <div className="flex flex-col gap-4 md:flex-row">
        {showCourseNav ? (
          <div className="shrink-0 md:w-[140px]">
            <CourseNavigation
              cid={courseId}
            />
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <CourseEditingContext.Provider value={currentUser?.role === "FACULTY" && course?.createdBy === userId}>
            {children}
          </CourseEditingContext.Provider>
        </div>
      </div>
    </div>
  );
}