import axios from "axios";
import type { User } from "./AccountContext";

const axiosWithCredentials =
  axios.create({
    withCredentials: true,
  });

const HTTP_SERVER =
  process.env
    .NEXT_PUBLIC_HTTP_SERVER;

const USERS_API =
  `${HTTP_SERVER}/api/users`;

export const signin =
  async (
    credentials: {
      username: string;
      password: string;
    }
  ) => {
    const response =
      await axiosWithCredentials.post(
        `${USERS_API}/signin`,
        credentials
      );

    return response.data;
  };

export const signup =
  async (
    user: {
      username: string;
      password: string;
      role?: string;
    }
  ) => {
    const response =
      await axiosWithCredentials.post(
        `${USERS_API}/signup`,
        user
      );

    return response.data;
  };

export const updateUser =
  async (
    user: {
      _id: string;
      [key: string]: unknown;
    }
  ) => {
    const response =
      await axiosWithCredentials.put<User>(
        `${USERS_API}/${user._id}`,
        user
      );

    return response.data;
  };

export const profile =
  async () => {
    const response =
      await axiosWithCredentials.get(
        `${USERS_API}/profile`
      );

    return response.data;
  };

export const signout =
  async () => {
    const response =
      await axiosWithCredentials.post(
        `${USERS_API}/signout`
      );

    return response.data;
  };
export type DirectoryUser = {
  _id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  email?: string;
  loginId?: string;
  section?: string;
  lastActivity?: string;
  totalActivity?: string;
};

export async function findUsers(params: { role?: string; name?: string } = {}, signal?: AbortSignal) {
  const { data } = await axiosWithCredentials.get<DirectoryUser[]>(USERS_API, { params, signal });
  return data;
}

export async function findUserById(id: string, signal?: AbortSignal) {
  const { data } = await axiosWithCredentials.get<DirectoryUser>(`${USERS_API}/${encodeURIComponent(id)}`, { signal });
  return data;
}

export async function createUser(fields: Omit<DirectoryUser, "_id"> & { password: string }) {
  const { data } = await axiosWithCredentials.post<DirectoryUser>(USERS_API, fields);
  return data;
}

export async function deleteUser(id: string) {
  await axiosWithCredentials.delete(`${USERS_API}/${encodeURIComponent(id)}`);
}
