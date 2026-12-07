"use client";

import { useEffect, useState } from "react";
import { errorMessage, findQuiz, type Quiz } from "./client";

export function useQuiz(cid: string, qid: string) {
  const [quiz, setQuiz] = useState<Quiz>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    findQuiz(cid, qid, controller.signal).then(setQuiz, (reason) => {
      if (!controller.signal.aborted) setError(errorMessage(reason));
    });
    return () => controller.abort();
  }, [cid, qid]);

  return { quiz, setQuiz, error, setError };
}
