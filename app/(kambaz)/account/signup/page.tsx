"use client";

import {
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";

import {
  useAccountContext,
} from "../AccountContext";

import * as client from "../client";

export default function Signup() {
  const router =
    useRouter();

  const {
    setCurrentUser,
  } =
    useAccountContext();

  const [
    user,
    setUser,
  ] = useState({
    username: "",
    password: "",
    role: "STUDENT",
  });

  const [error, setError] = useState("");

  const signup =
    async () => {
      setError("");
      try {
      const current =
        await client.signup(
          user
        );

      setCurrentUser(
        current
      );

      router.push(
        "/account/profile"
      );
      } catch {
        setError("Could not sign up. Check the fields or choose another username.");
      }
    };

  return (
    <div id="wd-signup-screen">
      <h1>Sign up</h1>

      <input
        value={user.username}
        onChange={(e) =>
          setUser({
            ...user,
            username:
              e.target.value,
          })
        }
        placeholder="username"
      />

      <br />

      <input
        type="password"
        value={user.password}
        onChange={(e) =>
          setUser({
            ...user,
            password:
              e.target.value,
          })
        }
        placeholder="password"
      />

      <br />

      <label className="block">
        Role{" "}
        <select className="rounded border px-2 py-1" value={user.role}
          onChange={(event) => setUser({ ...user, role: event.target.value })}>
          <option value="STUDENT">Student</option>
          <option value="FACULTY">Faculty</option>
        </select>
      </label>
      {error && <p role="alert">{error}</p>}

      <button
        type="button"
        onClick={signup}
      >
        Sign up
      </button>
    </div>
  );
}