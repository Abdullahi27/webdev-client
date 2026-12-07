"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FaPencilAlt, FaTrash } from "react-icons/fa";
import RichTextEditor from "./RichTextEditor";
import QuestionEditor, { newQuestion } from "./QuestionEditor";
import * as api from "./client";
import { useQuiz } from "./useQuiz";

const control = "rounded border border-neutral-300 px-2 py-1";
const button = "rounded border border-neutral-300 px-3 py-1.5 text-sm";
const primary = "rounded bg-red-600 px-3 py-1.5 text-sm text-white";

function localDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

export default function QuizEditor({ initialTab = "details" }: { initialTab?: "details" | "questions" }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { quiz, setQuiz, error, setError } = useQuiz(cid, qid);
  const [tab, setTab] = useState(initialTab);
  const [changes, setChanges] = useState<Partial<api.Quiz>>({});
  const [editing, setEditing] = useState<string>();
  const [draft, setDraft] = useState<api.QuestionDraft>();
  const [busy, setBusy] = useState(false);
  const path = api.quizzesPath(cid, qid);
  const list = api.quizzesPath(cid);
  if (!quiz) return error ? <p role="alert">{error}</p> : <p>Loading quiz…</p>;
  if (!quiz.canManage) return <p role="alert">Only the course faculty can edit this quiz.</p>;
  const settings = { ...quiz, ...changes };

  function field<K extends keyof api.Quiz>(key: K, value: api.Quiz[K]) {
    setChanges((current) => ({ ...current, [key]: value }));
  }

  async function act(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(api.errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  async function save(publish: boolean) {
    await api.saveQuiz(cid, qid, { ...changes, publish });
    router.push(publish ? list : path);
  }

  const options = [
    ["shuffleAnswers", "Shuffle Answers"], ["multipleAttempts", "Multiple Attempts"],
    ["oneQuestionAtATime", "One Question at a Time"], ["webcamRequired", "Webcam Required"],
    ["lockQuestions", "Lock Questions After Answering"],
  ] as const;

  return (
    <section id="wd-quiz-editor" className="space-y-4">
      <Link className="text-red-700 hover:underline" href={list}>← Quizzes</Link>
      <div className="flex flex-wrap justify-between gap-2 border-b pb-2">
        <h1 className="text-2xl font-semibold">Quiz Editor</h1>
        <span>{quiz.points} Points · {quiz.published ? "Published" : "Unpublished"}</span>
      </div>
      <div role="tablist" aria-label="Quiz editor" className="flex border-b">
        {(["details", "questions"] as const).map((name) => <button type="button" role="tab"
          key={name} aria-selected={tab === name} className={`px-4 py-2 capitalize ${tab === name ? "border-b-2 border-red-600 font-semibold" : ""}`}
          onClick={() => setTab(name)}>{name}</button>)}
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {tab === "details" ? <form role="tabpanel" className="space-y-4" onSubmit={(event) => { event.preventDefault(); void act(() => save(false)); }}>
        <label className="grid max-w-xl gap-1 font-medium">Title
          <input required className={control} value={settings.title} onChange={(event) => field("title", event.target.value)} />
        </label>
        <RichTextEditor label="Description" initial={settings.description} onChange={(value) => field("description", value)} />
        <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
          <label className="grid gap-1">Quiz Type<select className={control} value={settings.quizType} onChange={(event) => field("quizType", event.target.value as api.Quiz["quizType"])}>
            {api.quizTypes.map((value) => <option key={value}>{value}</option>)}
          </select></label>
          <label className="grid gap-1">Assignment Group<select className={control} value={settings.assignmentGroup}
            onChange={(event) => field("assignmentGroup", event.target.value as api.Quiz["assignmentGroup"])}>
            {api.assignmentGroups.map((value) => <option key={value}>{value}</option>)}
          </select></label>
          <label className="grid gap-1">Time Limit (minutes)<input required type="number" min="1" max="1440" className={control}
            value={Number.isNaN(settings.timeLimit) ? "" : settings.timeLimit} onChange={(event) => field("timeLimit", event.target.valueAsNumber)} /></label>
          <label className="grid gap-1">Show Correct Answers<select className={control} value={settings.showCorrectAnswers}
            onChange={(event) => field("showCorrectAnswers", event.target.value as api.Quiz["showCorrectAnswers"])}>
            {Object.entries(api.answerVisibility).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <label className="grid gap-1">Access Code<input className={control} value={settings.accessCode}
            onChange={(event) => field("accessCode", event.target.value)} /></label>
          <label className="grid gap-1">How Many Attempts<input type="number" min="1" max="100" required disabled={!settings.multipleAttempts}
            value={settings.multipleAttempts ? (Number.isNaN(settings.attemptLimit) ? "" : settings.attemptLimit) : 1}
            className={control} onChange={(event) => field("attemptLimit", event.target.valueAsNumber)} /></label>
        </div>
        <fieldset className="grid gap-2">
          <legend className="mb-2 font-semibold">Options</legend>
          {options.map(([key, label]) => <label key={key}>
            <input type="checkbox" checked={settings[key]} onChange={(event) => field(key, event.target.checked)} /> {label}
          </label>)}
        </fieldset>
        <div className="grid gap-3 rounded border p-3 sm:grid-cols-3">
          {([["due", "Due"], ["available", "Available"], ["until", "Until"]] as const).map(([key, label]) => <label className="grid gap-1" key={key}>{label}
            <input type="datetime-local" className={control} value={localDate(settings[key])}
              onChange={(event) => field(key, event.target.value ? new Date(event.target.value).toISOString() : null)} />
          </label>)}
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t pt-3">
          <Link className={button} href={list}>Cancel</Link>
          <button type="button" className={primary} disabled={busy}
            onClick={(event) => {
              if (!event.currentTarget.form?.reportValidity()) return;
              void act(() => save(true));
            }}>Save and Publish</button>
          <button type="submit" className={button} disabled={busy}>Save</button>
        </div>
      </form> : <div role="tabpanel" className="space-y-3">
        {!quiz.questions.length && !draft && <p>No questions yet.</p>}
        {quiz.questions.map((question) => <article className="rounded border" key={question._id}>
          <div className="flex items-center gap-3 bg-neutral-100 p-3">
            <span className="flex-1 font-medium">{question.title}</span>
            <span>{question.points} pts</span>
            <button type="button" aria-label={`Edit ${question.title}`} className="p-1" disabled={busy}
              onClick={() => { setEditing(question._id); setDraft(undefined); }}><FaPencilAlt /></button>
            <button type="button" aria-label={`Delete ${question.title}`} className="p-1 text-red-700" disabled={busy}
              onClick={() => {
                if (window.confirm(`Delete ${question.title}?`)) void act(async () => {
                  setQuiz(await api.deleteQuestion(cid, qid, question._id));
                  setEditing(undefined);
                });
              }}><FaTrash /></button>
          </div>
          {editing === question._id ? <QuestionEditor initial={question} busy={busy}
            onCancel={() => setEditing(undefined)}
            onSave={(draft) => act(async () => { setQuiz(await api.saveQuestion(cid, qid, draft)); setEditing(undefined); })} />
            : <div className="p-3" dangerouslySetInnerHTML={{ __html: question.prompt }} />}
        </article>)}
        {draft && <article className="rounded border">
          <div className="flex items-center gap-3 bg-neutral-100 p-3">
            <span className="flex-1 font-medium">{draft.title}</span>
            {editing !== "new" && <span>{api.questionTypes[draft.type]} · {draft.points} pt</span>}
            {editing !== "new" && <>
              <button type="button" className={button} onClick={() => setEditing("new")}>Edit</button>
              <button type="button" className={button} onClick={() => setDraft(undefined)}>Cancel</button>
            </>}
          </div>
          {editing === "new" && <QuestionEditor initial={draft} busy={busy}
            onCancel={() => { setDraft(undefined); setEditing(undefined); }}
            onSave={(question) => act(async () => {
              setQuiz(await api.saveQuestion(cid, qid, question));
              setDraft(undefined);
              setEditing(undefined);
            })} />}
        </article>}
        <div className="flex flex-wrap justify-between gap-2 border-t pt-3">
          <button type="button" className={button} disabled={Boolean(draft) || busy} onClick={() => { setDraft(newQuestion()); setEditing(undefined); }}>+ New Question</button>
          <div className="flex gap-2">
            <Link className={button} href={list}>Cancel</Link>
            <button type="button" className={primary} disabled={busy || Boolean(draft) || Boolean(editing)} onClick={() => act(() => save(false))}>Save</button>
          </div>
        </div>
      </div>}
    </section>
  );
}
