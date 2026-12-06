import Connection from "./Connection";
import Todos from "./Todos";
import Users from "../../(kambaz)/account/users/Users";

export default function Lab6() {
  return (
    <main className="max-w-4xl space-y-6 p-4">
      <h1 className="text-2xl font-bold">Lab 6 — MongoDB</h1>
      <Connection />
      <Todos />
      <Users />
    </main>
  );
}
