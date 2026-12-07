"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaBan, FaCheckCircle, FaEllipsisV, FaPlus, FaRegQuestionCircle } from "react-icons/fa";
import * as api from "./client";

type Sort = "title" | "due" | "available";

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const [data, setData] = useState<Awaited<ReturnType<typeof api.listQuizzes>>>();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>("title");
  const [open, setOpen] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const path = api.quizzesPath(cid);

  useEffect(() => {
    const controller = new AbortController();
    api.listQuizzes(cid, controller.signal).then(setData, (reason) => {
      if (!controller.signal.aborted) setError(api.errorMessage(reason));
    });
    return () => controller.abort();
  }, [cid]);

  async function act(action: () => Promise<unknown>) {
    setBusy(true);
    setOpen("");
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(api.errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  async function toggle(quiz: api.QuizSummary) {
    await api.publishQuiz(cid, quiz._id, !quiz.published);
    setData(await api.listQuizzes(cid));
  }

  const quizzes = (data?.quizzes ?? []).filter((quiz) => quiz.title.toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) =>
    sort === "title" ? a.title.localeCompare(b.title) : (a[sort] || "~").localeCompare(b[sort] || "~"));

  return (
    <section id="wd-quizzes">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Quizzes</h1>
      </div>
      {data && <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <input type="search" aria-label="Search quizzes" placeholder="Search for Quiz" className="rounded border px-3 py-1.5 text-sm"
          value={search} onChange={(event) => setSearch(event.target.value)} />
        {data.canManage && <button type="button" id="wd-add-quiz" disabled={busy}
          className="rounded bg-red-600 px-3 py-2 text-sm font-medium text-white"
          onClick={() => act(async () => {
            const quiz = await api.createQuiz(cid);
            router.push(`${path}/${quiz._id}/edit`);
          })}><FaPlus className="inline" /> Quiz</button>}
      </div>}
      {error && <p role="alert" className="my-2 text-red-700">{error}</p>}
      {!data && !error && <p>Loading quizzes…</p>}
      {data && <div className="border border-neutral-300">
        <h2 className="bg-neutral-200 px-4 py-2 font-semibold">Quizzes</h2>
        {!quizzes.length && <p className="p-4">{search.trim() ? "No quizzes match your search." : data.canManage ? "No quizzes yet. Click + Quiz to add one." : "No quizzes are available."}</p>}
        <ul className="m-0 list-none p-0">
          {quizzes.map((quiz) => <li key={quiz._id} className="flex items-center gap-3 border-t border-neutral-300 border-l-4 border-l-green-600 p-3">
            <FaRegQuestionCircle className="shrink-0 text-green-700" aria-hidden />
            <div className="min-w-0 flex-1">
              <Link href={`${path}/${quiz._id}`} className="font-semibold text-neutral-900 hover:underline">{quiz.title}</Link>
              <p className="text-sm text-neutral-700">
                <strong>{quiz.availability === "closed" ? "Closed" : quiz.availability === "upcoming"
                  ? `Not available until ${api.formatDate(quiz.available)}` : "Available"}</strong>
                {" | "}Due {api.formatDate(quiz.due)}{" | "}{quiz.points} pts{" | "}{quiz.questionCount} {quiz.questionCount === 1 ? "question" : "questions"}
                {quiz.latestScore !== undefined && <>{" | "}Score: {quiz.latestScore}</>}
              </p>
            </div>
            {data.canManage && <>
              <button type="button" disabled={busy} aria-label={quiz.published ? "Unpublish quiz" : "Publish quiz"}
                className={quiz.published ? "text-green-700" : "text-neutral-500"}
                onClick={() => act(() => toggle(quiz))}>{quiz.published ? <FaCheckCircle /> : <FaBan />}</button>
              <div className="relative">
                <button type="button" aria-label={`Options for ${quiz.title}`} aria-expanded={open === quiz._id}
                  className="p-2" onClick={() => setOpen(open === quiz._id ? "" : quiz._id)}><FaEllipsisV /></button>
                {open === quiz._id && <div className="absolute right-0 z-20 grid w-48 gap-1 rounded border bg-white p-2 text-sm shadow">
                  <Link className="px-2 py-1 hover:bg-neutral-100" href={`${path}/${quiz._id}`}>Edit</Link>
                  <button type="button" className="px-2 py-1 text-left hover:bg-neutral-100" disabled={busy} onClick={() => act(() => toggle(quiz))}>
                    {quiz.published ? "Unpublish" : "Publish"}
                  </button>
                  <button type="button" className="px-2 py-1 text-left text-red-700 hover:bg-neutral-100" disabled={busy} onClick={() => {
                    if (window.confirm(`Delete ${quiz.title}?`)) void act(async () => {
                      await api.deleteQuiz(cid, quiz._id);
                      setData(await api.listQuizzes(cid));
                    });
                  }}>Delete</button>
                  <label className="grid gap-1 px-2 py-1">Sort by
                    <select className="rounded border px-1" value={sort} onChange={(event) => { setSort(event.target.value as Sort); setOpen(""); }}>
                      <option value="title">Name</option><option value="due">Due date</option><option value="available">Available date</option>
                    </select>
                  </label>
                </div>}
              </div>
            </>}
          </li>)}
        </ul>
      </div>}
    </section>
  );
}
