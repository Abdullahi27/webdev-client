import Link from "next/link";

export default function ProjectInformation() {
  return (
    <main id="wd-project-information" className="max-w-2xl space-y-4 p-4">
      <Link className="text-red-700 hover:underline" href="/">← Kambaz Quizzes</Link>
      <h1 className="text-3xl font-semibold">Project information</h1>
      <p>CS5610 — Web Development, Fall 2026</p>
      <section>
        <h2 className="text-xl font-semibold">Team</h2>
        <ul className="list-disc pl-5">
          <li>Abdullahi Abdirahman — Section 9</li>
          <li>Koshin Mohamed — Section 9 (pending confirmation)</li>
        </ul>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Using Quizzes</h2>
        <p>Faculty create a course, add questions, preview the quiz, and publish it. Students enroll from the dashboard, take available quizzes, and return to Quiz Details to see their latest result.</p>
      </section>
      <ul className="space-y-1">
        <li><a className="underline" href="https://github.com/Abdullahi27/webdev-client/tree/final-project">Frontend GitHub repository</a></li>
        <li><a className="underline" href="https://github.com/Abdullahi27/webdev-server/tree/final-project">Backend GitHub repository</a></li>
      </ul>
    </main>
  );
}
