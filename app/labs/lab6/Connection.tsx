"use client";

import { useState } from "react";
import { LAB6_API, readStatus } from "./client";

export default function Connection() {
  const [status, setStatus] = useState("Click to read the connection status.");

  async function check() {
    try {
      setStatus("Checking…");
      setStatus((await readStatus()).note);
    } catch {
      setStatus("Could not reach the Lab 6 server.");
    }
  }

  return (
    <section>
      <h2 className="text-xl font-semibold">MongoDB connection</h2>
      <button type="button" onClick={check} className="rounded border px-2">Read connection status</button>{" "}
      <a className="underline" href={`${LAB6_API}/status`}>Status JSON</a>
      <p role="status">{status}</p>
    </section>
  );
}
