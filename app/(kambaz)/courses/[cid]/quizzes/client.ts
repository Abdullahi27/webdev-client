import axios from "axios";

const api = axios.create({ withCredentials: true });
const server = process.env.NEXT_PUBLIC_HTTP_SERVER;

export const quizTypes = ["Graded Quiz", "Practice Quiz", "Graded Survey", "Ungraded Survey"] as const;
export const assignmentGroups = ["Quizzes", "Exams", "Assignments", "Project"] as const;
export const answerVisibility = { never: "Never", afterSubmit: "After submission", afterClose: "After Available Until" } as const;
export const questionTypes = { MULTIPLE_CHOICE: "Multiple Choice", TRUE_FALSE: "True / False", FILL_BLANK: "Fill in the Blank" } as const;
export type Answer = string | boolean;
export type Question = {
  _id: string;
  title: string;
  type: keyof typeof questionTypes;
  prompt: string;
  points: number;
  choices?: { id: string; text: string }[];
};
export type QuestionDraft = Question & {
  correctChoice?: string;
  correctBoolean?: boolean;
  acceptedAnswers?: string[];
};
export type QuizSummary = {
  _id: string;
  title: string;
  description: string;
  points: number;
  questionCount: number;
  published: boolean;
  due: string | null;
  available: string | null;
  until: string | null;
  availability: "available" | "upcoming" | "closed";
  latestScore?: number;
};
export type Quiz = QuizSummary & {
  canManage: boolean;
  quizType: typeof quizTypes[number];
  assignmentGroup: typeof assignmentGroups[number];
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  attemptLimit: number;
  showCorrectAnswers: keyof typeof answerVisibility;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestions: boolean;
  questions: QuestionDraft[];
  requiresCode?: boolean;
  active?: boolean;
  remaining?: number;
  latest?: Result | null;
};
export type Attempt = {
  id: string;
  title: string;
  questions: Question[];
  answers: Record<string, Answer>;
  index: number;
  expiresAt: number;
  oneQuestionAtATime: boolean;
  lockQuestions: boolean;
};
export type Result = {
  id: string;
  startedAt: number;
  submittedAt: number;
  score: number;
  points: number;
  items: { question: Question; answer?: Answer; correct: boolean; expected?: Answer | string[] }[];
};

export const quizzesPath = (cid: string, qid?: string) => `/courses/${encodeURIComponent(cid)}/quizzes${qid ? `/${encodeURIComponent(qid)}` : ""}`;
const url = (cid: string, qid?: string) => `${server}/api${quizzesPath(cid, qid)}`;

export const listQuizzes = async (cid: string, signal?: AbortSignal) =>
  (await api.get<{ canManage: boolean; quizzes: QuizSummary[] }>(url(cid), { signal })).data;
export const findQuiz = async (cid: string, qid: string, signal?: AbortSignal) =>
  (await api.get<Quiz>(url(cid, qid), { signal })).data;
export const createQuiz = async (cid: string) => (await api.post<Quiz>(url(cid))).data;
export const saveQuiz = async (cid: string, qid: string, data: Partial<Quiz> & { publish: boolean }) =>
  (await api.put<Quiz>(url(cid, qid), data)).data;
export const publishQuiz = async (cid: string, qid: string, published: boolean) =>
  (await api.patch<Quiz>(`${url(cid, qid)}/published`, { published })).data;
export const deleteQuiz = (cid: string, qid: string) => api.delete(url(cid, qid));

export async function saveQuestion(cid: string, qid: string, question: QuestionDraft) {
  const path = `${url(cid, qid)}/questions`;
  const response = question._id ? await api.put<Quiz>(`${path}/${question._id}`, question) : await api.post<Quiz>(path, question);
  return response.data;
}

export const deleteQuestion = async (cid: string, qid: string, id: string) =>
  (await api.delete<Quiz>(`${url(cid, qid)}/questions/${id}`)).data;

export const startAttempt = async (cid: string, qid: string, preview: boolean, accessCode: string) =>
  (await api.post<Attempt>(`${url(cid, qid)}/${preview ? "preview" : "attempts"}`, { accessCode })).data;

export const endPreview = (cid: string, qid: string) => api.delete(`${url(cid, qid)}/preview`);

export const changeAttempt = async (
  cid: string, qid: string, preview: boolean, id: string,
  data: { answers: Record<string, Answer>; index?: number; submit?: boolean },
) => (await api.patch<{ attempt?: Attempt; result?: Result }>(
  `${url(cid, qid)}/${preview ? "preview" : "attempts"}/${id}`, data
)).data;

export function errorMessage(error: unknown) {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === "string") {
    return error.response.data.message;
  }
  return "Could not complete the quiz request. Please try again.";
}

export function formatDate(date: string | number | null) {
  return date ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(date)) : "—";
}
