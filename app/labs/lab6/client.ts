import axios from "axios";

export const LAB6_API = `${process.env.NEXT_PUBLIC_HTTP_SERVER}/lab6`;

export type Todo = {
  _id: string;
  title: string;
  completed: boolean;
};

export async function readStatus() {
  const { data } = await axios.get<{ mongo: boolean; note: string }>(`${LAB6_API}/status`);
  return data;
}

export async function findTodos(completedOnly: boolean) {
  const { data } = await axios.get<Todo[]>(`${LAB6_API}/todos`, {
    params: completedOnly ? { completed: true } : undefined,
  });
  return data;
}

export async function createTodo(title: string) {
  const { data } = await axios.post<Todo>(`${LAB6_API}/todos`, { title });
  return data;
}

export async function updateTodo(todo: Todo) {
  const { _id, ...fields } = todo;
  await axios.put(`${LAB6_API}/todos/${encodeURIComponent(_id)}`, fields);
}

export async function deleteTodo(id: string) {
  await axios.delete(`${LAB6_API}/todos/${encodeURIComponent(id)}`);
}
