"use client";

import { useAccountContext } from "../AccountContext";
import Users from "./Users";

export default function AccountUsers() {
  const { currentUser, setCurrentUser } = useAccountContext();
  if (currentUser?.role !== "ADMIN") return <p>Sign in as an administrator to manage users.</p>;
  return <Users onChange={(id, user) => {
    if (id === currentUser._id) setCurrentUser(user ? { ...currentUser, ...user } : null);
  }} />;
}
