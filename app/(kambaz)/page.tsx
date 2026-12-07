import Link from "next/link";

export default function Kambaz() {
  return (
    <main id="wd-final-project" className="max-w-2xl space-y-5 p-4">
      <div>
        <h1 className="text-3xl font-semibold">Kambaz Quizzes</h1>
        <p className="mt-2 text-neutral-700">CS5610 — Web Development, Fall 2026</p>
      </div>
      <section aria-labelledby="wd-project-team">
        <h2 id="wd-project-team" className="text-xl font-semibold">Team</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>Abdullahi Abdirahman — Section 9</li>
          <li>Koshin Mohamed — Section 9 (pending confirmation)</li>
        </ul>
      </section>
      <nav aria-label="Project links" className="flex flex-wrap gap-3">
        <Link className="rounded bg-red-600 px-3 py-2 text-white" href="/account/signin">Sign in</Link>
        <Link className="rounded border px-3 py-2" href="/account/signup">Sign up</Link>
        <Link className="rounded border px-3 py-2" href="/labs">Labs</Link>
        <Link className="rounded border px-3 py-2" href="/project">Project information</Link>
      </nav>
      <ul className="space-y-1">
        <li><a className="underline" href="https://github.com/Abdullahi27/webdev-client/tree/final-project">Frontend GitHub repository</a></li>
        <li><a className="underline" href="https://github.com/Abdullahi27/webdev-server/tree/final-project">Backend GitHub repository</a></li>
      </ul>
    </main>
  );
}
