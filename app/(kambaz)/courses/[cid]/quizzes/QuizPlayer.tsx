"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import * as api from "./client";
import QuizResult from "./QuizResult";
import { useQuiz } from "./useQuiz";

const button = "rounded border border-neutral-300 px-3 py-1.5";
const primary = "rounded bg-red-600 px-3 py-1.5 font-medium text-white";

export default function QuizPlayer({ preview = false }: { preview?: boolean }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { quiz, error, setError } = useQuiz(cid, qid);
  const [attempt, setAttempt] = useState<api.Attempt>();
  const [answers, setAnswers] = useState<Record<string, api.Answer>>({});
  const [result, setResult] = useState<api.Result>();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState<number>();

  const path = api.quizzesPath(cid, qid);

  useEffect(() => {
    if (!attempt || result) return;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((attempt.expiresAt - Date.now()) / 1000));
      setSeconds(remaining);

    }, 250);
    return () => window.clearInterval(interval);
  }, [attempt, result]);

  const attemptId = attempt?.id;
  const expiresAt = attempt?.expiresAt;

  useEffect(() => {
    if (!attemptId || expiresAt === undefined || result) return;
    const timer = window.setTimeout(() => {
      api.changeAttempt(cid, qid, preview, attemptId, { answers: {}, submit: true })
        .then((data) => {
          if (data.result) setResult(data.result);
        }, (reason) => setError(api.errorMessage(reason)));
    }, Math.max(0, expiresAt - Date.now()) + 100);
    return () => window.clearTimeout(timer);
  }, [attemptId, expiresAt, result, cid, qid, preview, setError]);

  async function run(action: () => Promise<void>) {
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

  async function begin() {
    const started = await api.startAttempt(cid, qid, preview, code);
    setAttempt(started);
    setAnswers(started.answers);
    setSeconds(Math.max(0, Math.ceil((started.expiresAt - Date.now()) / 1000)));
  }

  async function advance(index?: number, submit = false) {
    if (!attempt) return;
    const current = attempt.questions[attempt.index];
    const payload = attempt.oneQuestionAtATime && attempt.lockQuestions
      ? (current && current._id in answers ? { [current._id]: answers[current._id] } : {})
      : answers;
    const data = await api.changeAttempt(cid, qid, preview, attempt.id, { answers: payload, index, submit });
    if (data.result) {
      setResult(data.result);
      if (!preview) router.replace(path);
    } else if (data.attempt) {
      setAttempt(data.attempt);
      setAnswers(data.attempt.answers);
    }
  }

  function answer(id: string, value: api.Answer) {
    setAnswers((current) => ({ ...current, [id]: value }));
  }

  if (!quiz) return error ? <p role="alert">{error}</p> : <p>Loading quiz…</p>;
  if (preview !== quiz.canManage) return <p role="alert">{preview ? "Faculty access required." : "Use Faculty Preview."}</p>;

  const questions = attempt?.oneQuestionAtATime ? attempt.questions.slice(attempt.index, attempt.index + 1) : attempt?.questions ?? [];
  const hasNext = !!attempt && attempt.oneQuestionAtATime && attempt.index < attempt.questions.length - 1;
  const mayStart = quiz.active || (quiz.questionCount > 0 &&
    (preview || (quiz.availability === "available" && Boolean(quiz.remaining))));

  return (
    <section className="space-y-4" id="wd-quiz-player">
      <div className="flex flex-wrap justify-between gap-2">
        {preview && attempt && !result ? (
          <button className={button} type="button" disabled={busy} onClick={() => run(async () => {
            await api.endPreview(cid, qid);
            router.push(path);
          })}>End Preview</button>
        ) : <Link className="text-red-700 hover:underline" href={path}>← Quiz Details</Link>}
        {preview && <button className={button} type="button" disabled={busy} onClick={() => run(async () => {
          await api.endPreview(cid, qid);
          router.push(`${path}/edit/questions`);
        })}>Edit Quiz</button>}
      </div>
      <h1 className="text-2xl font-semibold">{preview ? "Preview: " : ""}{attempt?.title ?? quiz.title}</h1>
      {preview && <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-sm">This is a preview. Answers do not count as a student attempt.</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {result ? <QuizResult result={result} preview={preview} /> : !attempt ? (
        <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); void run(begin); }}>
          <p>{quiz.questionCount} questions · {quiz.points} pts · {quiz.timeLimit} minutes</p>
          {!preview && quiz.requiresCode && !quiz.active && <label className="block">Access code
            <input type="password" className="ms-2 rounded border px-2 py-1" value={code} onChange={(event) => setCode(event.target.value)} required />
          </label>}
          {mayStart
            ? <button type="submit" disabled={busy} className={primary}>{preview ? "Start Preview" : quiz.active ? "Resume Quiz" : "Begin Quiz"}</button>
            : <p>{quiz.questionCount === 0 ? "This quiz has no questions." : "This quiz is unavailable."}</p>}
        </form>
      ) : <>
        <div className="flex justify-between border-b pb-2 text-sm">
          <span>{attempt.oneQuestionAtATime ? `Question ${attempt.index + 1} of ${attempt.questions.length}` : `${attempt.questions.length} questions`}</span>
          <span>Time remaining: {seconds === undefined ? "—" : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}</span>
        </div>
        {questions.map((question) => <fieldset key={question._id} disabled={busy || seconds === 0} className="space-y-2 rounded border px-4 pb-4">
          <legend className="px-2 font-semibold">{question.title} · {question.points} pts</legend>
          <div dangerouslySetInnerHTML={{ __html: question.prompt }} />
          {question.type === "MULTIPLE_CHOICE" && question.choices?.map((choice) => <label className="block whitespace-pre-wrap" key={choice.id}>
            <input type="radio" name={question._id} checked={answers[question._id] === choice.id} onChange={() => answer(question._id, choice.id)} /> {choice.text}
          </label>)}
          {question.type === "TRUE_FALSE" && [true, false].map((value) => <label className="block" key={String(value)}>
            <input type="radio" name={question._id} checked={answers[question._id] === value} onChange={() => answer(question._id, value)} /> {value ? "True" : "False"}
          </label>)}
          {question.type === "FILL_BLANK" && <label className="block">Answer
            <input className="ms-2 rounded border px-2 py-1" maxLength={4000} value={String(answers[question._id] ?? "")}
              onChange={(event) => answer(question._id, event.target.value)} />
          </label>}
        </fieldset>)}
        <div className="flex flex-wrap justify-end gap-2">
          {attempt.oneQuestionAtATime && attempt.index > 0 && !attempt.lockQuestions && <button type="button" className={button} disabled={busy}
            onClick={() => run(() => advance(attempt.index - 1))}>Previous</button>}
          {hasNext && <button type="button" className={button} disabled={busy}
            onClick={() => run(() => advance(attempt.index + 1))}>Next</button>}
          {!hasNext && <button type="button" className={primary} disabled={busy}
            onClick={() => run(() => advance(undefined, true))}>{preview ? "Submit Preview" : "Submit Quiz"}</button>}
        </div>
      </>}
    </section>
  );
}
