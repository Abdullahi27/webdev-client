"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { answerVisibility, formatDate, quizzesPath } from "../client";
import QuizResult from "../QuizResult";
import { useQuiz } from "../useQuiz";

const button = "rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium";

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { quiz, error } = useQuiz(cid, qid);
  const path = quizzesPath(cid, qid);
  if (error) return <p role="alert">{error}</p>;
  if (!quiz) return <p>Loading quiz…</p>;

  const rows = [
    ["Quiz Type", quiz.quizType], ["Points", quiz.points], ["Assignment Group", quiz.assignmentGroup],
    ["Shuffle Answers", quiz.shuffleAnswers], ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", quiz.multipleAttempts], ["How Many Attempts", quiz.multipleAttempts ? quiz.attemptLimit : 1],
    ["Show Correct Answers", answerVisibility[quiz.showCorrectAnswers]], ["Access Code", quiz.accessCode || "—"],
    ["One Question at a Time", quiz.oneQuestionAtATime], ["Webcam Required", quiz.webcamRequired],
    ["Lock Questions After Answering", quiz.lockQuestions],
  ];

  return (
    <section id="wd-quiz-details" className="space-y-4">
      <Link className="text-red-700 hover:underline" href={quizzesPath(cid)}>← Quizzes</Link>
      {quiz.canManage && <div className="flex justify-end gap-2 border-b pb-3">
        <span className={`mr-auto self-center text-sm ${quiz.published ? "text-green-700" : "text-neutral-600"}`}>
          {quiz.published ? "✓ Published" : "Unpublished"}
        </span>
        <Link className={button} href={`${path}/preview`}>Preview</Link>
        <Link className={button} href={`${path}/edit`}>Edit</Link>
      </div>}
      <h1 className="text-2xl font-semibold">{quiz.title}</h1>
      <div className="[&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5" dangerouslySetInnerHTML={{ __html: quiz.description }} />
      {quiz.canManage ? <>
        <dl className="grid max-w-xl grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-4 gap-y-2">
          {rows.map(([label, value]) => <div className="contents" key={String(label)}>
            <dt className="font-medium">{label}</dt><dd>{typeof value === "boolean" ? (value ? "Yes" : "No") : value}</dd>
          </div>)}
        </dl>
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b"><tr><th className="p-2">Due</th><th className="p-2">Available</th><th className="p-2">Until</th></tr></thead>
          <tbody><tr><td className="p-2">{formatDate(quiz.due)}</td><td className="p-2">{formatDate(quiz.available)}</td><td className="p-2">{formatDate(quiz.until)}</td></tr></tbody>
        </table>
      </> : <>
        <p>{quiz.points} pts · {quiz.questionCount} questions · {quiz.timeLimit} minutes</p>
        <p>Due {formatDate(quiz.due)} · {quiz.remaining} attempts remaining</p>
        {quiz.active || (quiz.remaining && quiz.availability === "available" && quiz.questionCount > 0)
          ? <Link className="inline-block rounded bg-red-600 px-3 py-2 text-white" href={`${path}/take`}>{quiz.active ? "Resume Quiz" : "Start Quiz"}</Link>
          : <p>{quiz.availability === "upcoming" ? `Not available until ${formatDate(quiz.available)}`
              : quiz.availability === "closed" ? "Closed" : quiz.remaining ? "This quiz has no questions." : "No attempts remaining."}</p>}
        {quiz.latest && <QuizResult result={quiz.latest} />}
      </>}
    </section>
  );
}
