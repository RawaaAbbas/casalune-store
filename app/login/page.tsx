"use client";

import { Suspense, useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { login, signup } from "../actions/auth";

const errorMessages: Record<string, string> = {
  facebook: "Facebook sign-in didn't work. Please try again.",
  "no-email":
    "Facebook didn't share an email, so we couldn't create your account.",
  "email-exists":
    "This email already has an account. Sign in with your password.",
};

function LoginForm() {
  const searchParams = useSearchParams();
  const errorKey = searchParams.get("error") ?? "";
  const urlError = Object.hasOwn(errorMessages, errorKey)
    ? errorMessages[errorKey]
    : null;
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signupState, signupAction, signupPending] = useActionState(signup, {
    message: "",
    ok: false,
  });
  const [loginState, loginAction, loginPending] = useActionState(login, {
    message: "",
    ok: false,
  });

  const isSignup = mode === "signup";
  const state = isSignup ? signupState : loginState;
  const pending = isSignup ? signupPending : loginPending;

  return (
    <main className="min-h-screen bg-white px-6 py-16 text-black">
      <div className="mx-auto max-w-sm text-[13px]">
        <h1 className="mb-8 text-2xl">
          {isSignup ? "Create an account" : "Sign in"}
        </h1>

        {urlError && <p className="mb-6 text-black/50">{urlError}</p>}

        <form
          action={isSignup ? signupAction : loginAction}
          className="flex flex-col gap-6"
        >
          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            defaultValue={state.email}
            className="border-b border-black/30 py-2 outline-none"
          />
          <input
            name="password"
            type="password"
            required
            minLength={isSignup ? 8 : undefined}
            placeholder="Password"
            className="border-b border-black/30 py-2 outline-none"
          />
          <button
            type="submit"
            disabled={pending}
            className="w-full cursor-pointer bg-black py-3 text-white disabled:opacity-50"
          >
            {pending
              ? "Please wait..."
              : isSignup
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        {state.message && (
          <p className={`mt-4 ${state.ok ? "text-black" : "text-black/50"}`}>
            {state.message}
          </p>
        )}

        <div className="my-8 flex items-center gap-4 text-black/40">
          <span className="h-px flex-1 bg-black/15" />
          <span>or</span>
          <span className="h-px flex-1 bg-black/15" />
        </div>

        <a
          href="/login/facebook"
          className="block w-full border border-black/30 py-3 text-center transition-colors duration-300 hover:border-black hover:bg-black hover:text-white"
        >
          Continue with Facebook
        </a>

        <button
          onClick={() => setMode(isSignup ? "signin" : "signup")}
          className="mt-8 cursor-pointer underline underline-offset-4"
        >
          {isSignup
            ? "Already have an account? Sign in"
            : "No account? Create one"}
        </button>

        <Link href="/" className="mt-4 block underline underline-offset-4">
          Back to shop
        </Link>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-white" />}>
      <LoginForm />
    </Suspense>
  );
}
