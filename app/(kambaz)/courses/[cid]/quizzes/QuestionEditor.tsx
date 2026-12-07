"use client";

import { useState } from "react";
import RichTextEditor from "./RichTextEditor";
import { questionTypes, type QuestionDraft } from "./client";

const input = "w-full rounded border border-neutral-300 px-2 py-1";
const button = "rounded border border-neutral-300 px-3 py-1.5 text-sm";

export function newQuestion(): QuestionDraft {
  const first = crypto.randomUUID();
  return {
    _id: "", title: "New Question", type: "MULTIPLE_CHOICE", points: 1, prompt: "",
    choices: [{ id: first, text: "" }, { id: crypto.randomUUID(), text: "" }],
    correctChoice: first, correctBoolean: true, acceptedAnswers: [""],
  };
}

export default function QuestionEditor({ initial, busy, onCancel, onSave }: {
  initial: QuestionDraft;
  busy: boolean;
  onCancel: () => void;
  onSave: (question: QuestionDraft) => void;
}) {
  const [question, setQuestion] = useState(initial);
  const change = (fields: Partial<QuestionDraft>) => setQuestion((current) => ({ ...current, ...fields }));
  const choices = question.choices ?? [];
  const answers = question.acceptedAnswers ?? [];

  return (
    <form className="space-y-3 border-t p-3" onSubmit={(event) => { event.preventDefault(); onSave(question); }}>
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_6rem]">
        <label>Title<input className={input} required value={question.title} onChange={(event) => change({ title: event.target.value })} /></label>
        <label>Question Type<select className={input} value={question.type}
          onChange={(event) => {
            const type = event.target.value as QuestionDraft["type"];
            const defaults = newQuestion();
            change({
              type,
              choices: choices.length ? choices : defaults.choices,
              correctChoice: choices.length ? question.correctChoice : defaults.correctChoice,
              correctBoolean: question.correctBoolean ?? true,
              acceptedAnswers: answers.length ? answers : [""],
            });
          }}>
          {Object.entries(questionTypes).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <label>Points<input className={input} type="number" required min="0" max="10000" step="any"
          value={Number.isNaN(question.points) ? "" : question.points}
          onChange={(event) => change({ points: event.target.valueAsNumber })} /></label>
      </div>
      <RichTextEditor label="Question" initial={initial.prompt} onChange={(prompt) => change({ prompt })} />
      {question.type === "MULTIPLE_CHOICE" && <fieldset className="space-y-2">
        <legend className="font-medium">Choices</legend>
        {choices.map((choice, index) => <div key={choice.id} className="flex items-center gap-2">
          <input type="radio" name="correct-choice" aria-label={`Mark choice ${index + 1} correct`}
            checked={question.correctChoice === choice.id} onChange={() => change({ correctChoice: choice.id })} />
          <textarea required aria-label={`Choice ${index + 1}`} className={input} value={choice.text}
            onChange={(event) => change({ choices: choices.map((row) => row.id === choice.id ? { ...row, text: event.target.value } : row) })} />
          <button type="button" className={button} disabled={choices.length <= 2} onClick={() => {
            const next = choices.filter((row) => row.id !== choice.id);
            change({ choices: next, correctChoice: question.correctChoice === choice.id ? next[0]?.id : question.correctChoice });
          }}>Remove choice</button>
        </div>)}
        <button type="button" className={button} onClick={() => change({ choices: [...choices, { id: crypto.randomUUID(), text: "" }] })}>Add choice</button>
      </fieldset>}
      {question.type === "TRUE_FALSE" && <fieldset className="flex gap-4">
        <legend className="font-medium">Correct answer</legend>
        {[true, false].map((value) => <label key={String(value)}>
          <input type="radio" name="correct-boolean" checked={question.correctBoolean === value}
            onChange={() => change({ correctBoolean: value })} /> {value ? "True" : "False"}
        </label>)}
      </fieldset>}
      {question.type === "FILL_BLANK" && <fieldset className="space-y-2">
        <legend className="font-medium">Accepted answers</legend>
        {answers.map((answer, index) => <div key={index} className="flex gap-2">
          <input required className={input} aria-label={`Accepted answer ${index + 1}`} value={answer}
            onChange={(event) => change({ acceptedAnswers: answers.map((row, i) => i === index ? event.target.value : row) })} />
          <button type="button" className={button} disabled={answers.length <= 1}
            onClick={() => change({ acceptedAnswers: answers.filter((_, i) => i !== index) })}>Remove answer</button>
        </div>)}
        <button type="button" className={button} onClick={() => change({ acceptedAnswers: [...answers, ""] })}>Add answer</button>
      </fieldset>}
      <div className="flex justify-end gap-2">
        <button type="button" className={button} disabled={busy} onClick={onCancel}>Cancel</button>
        <button type="submit" className="rounded bg-red-600 px-3 py-1.5 text-sm text-white" disabled={busy}>
          {initial._id ? "Update Question" : "Save Question"}
        </button>
      </div>
    </form>
  );
}
