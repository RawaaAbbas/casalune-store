"use server";

import bcrypt from "bcryptjs";
import { pool } from "../lib/db";
import { redirect } from "next/navigation";
import { createSession, deleteSession } from "../lib/session";

type State = { message: string; ok: boolean; email?: string };

export async function signup(_prev: State, formData: FormData): Promise<State> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return { message: "Please enter a valid email.", ok: false, email };
  }
  if (password.length < 8) {
    return {
      message: "Password must be at least 8 characters.",
      ok: false,
      email,
    };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await pool.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2)",
      [email, passwordHash],
    );
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return { message: "This email is already registered.", ok: false, email };
    }
    console.error("signup failed:", error);
    return {
      message: "Something went wrong. Please try again.",
      ok: false,
      email,
    };
  }

  return { message: "Account created.", ok: true };
}

export async function login(_prev: State, formData: FormData): Promise<State> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  const result = await pool.query(
    "SELECT id, password_hash FROM users WHERE email = $1",
    [email],
  );
  const user = result.rows[0];

  const passwordOk = user?.password_hash
    ? await bcrypt.compare(password, user.password_hash)
    : false;

  if (!passwordOk) {
    return { message: "Incorrect email or password.", ok: false, email };
  }

  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
