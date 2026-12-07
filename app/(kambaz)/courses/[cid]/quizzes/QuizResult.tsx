import { formatDate, type Answer, type Question, type Result } from "./client";

function answerLabel(question: Question, answer?: Answer | string[]) {
  if (answer === undefined || answer === "") return "No answer";
  if (Array.isArray(answer)) return answer.join(", ");
  if (question.type === "MULTIPLE_CHOICE") return question.choices?.find(({ id }) => id === answer)?.text ?? "No answer";
  if (typeof answer === "boolean") return answer ? "True" : "False";
  return answer;
}

export default function QuizResult({ result, preview = false }: { result: Result; preview?: boolean }) {
  return (
    <section className="space-y-3" id="wd-quiz-result">
      <h2 className="text-xl font-semibold">{preview ? "Preview Results" : "Latest Attempt"}</h2>
      <p className="font-semibold">Score: {result.score} / {result.points}</p>
      <p className="text-sm text-neutral-700">Taken {formatDate(result.startedAt)} · Submitted {formatDate(result.submittedAt)}</p>
      <ol className="grid gap-3">
        {result.items.map(({ question, answer, correct, expected }) => (
          <li key={question._id} className={`rounded border p-3 ${correct ? "border-green-600 bg-green-50" : "border-red-600 bg-red-50"}`}>
            <h3 className={`font-semibold ${correct ? "text-green-800" : "text-red-800"}`}>
              {correct ? "✓ Correct" : "✗ Incorrect"} — {question.title}
            </h3>
            <div className="my-2" dangerouslySetInnerHTML={{ __html: question.prompt }} />
            <p>Your answer: {answerLabel(question, answer)}</p>
            {expected !== undefined && <p>Correct answer: {answerLabel(question, expected)}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
