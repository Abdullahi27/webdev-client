"use client";

import { usePathname } from "next/navigation";

export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";

  const sections = pathname.split("/");
  const section = sections[3] === "quizzes" ? "quizzes" : (sections.at(-1) ?? "");

  const label =
    section === "table"
      ? "People"
      : section.charAt(0).toUpperCase() + section.slice(1);

  return (
    <span>
      {course?.name} &gt; {label}
    </span>
  );
}