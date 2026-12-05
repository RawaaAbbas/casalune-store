import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "../lib/session";
import { pool } from "../lib/db";
import { logout } from "../actions/auth";

async function AccountDetails() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const result = await pool.query(
    "SELECT email, created_at FROM users WHERE id = $1",
    [session.userId],
  );
  const user = result.rows[0];
  if (!user) {
    redirect("/login");
  }

  const since = new Date(user.created_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-fit">
        <span
          className="absolute left-1/2 top-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-chalk/10 motion-safe:animate-fade-in"
          style={{ animationDelay: "500ms" }}
        />
        <span
          className="absolute left-1/2 top-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-chalk/5 motion-safe:animate-fade-in"
          style={{ animationDelay: "700ms" }}
        />
        <div className="relative rounded-full motion-safe:animate-halo">
          <div className="grid size-28 place-items-center rounded-full bg-moon text-5xl font-medium text-night motion-safe:animate-moon-rise">
            {user.email.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>

      <h1
        className="mt-12 text-4xl font-light motion-safe:animate-fade-in"
        style={{ animationDelay: "350ms" }}
      >
        Welcome back
      </h1>
      <p
        className="mt-3 break-all text-[15px] text-chalk/70 motion-safe:animate-fade-in"
        style={{ animationDelay: "450ms" }}
      >
        {user.email}
      </p>
      <p
        className="mt-1 text-[13px] text-chalk/50 motion-safe:animate-fade-in"
        style={{ animationDelay: "550ms" }}
      >
        Member since {since}
      </p>

      <div
        className="mt-12 flex w-full max-w-sm flex-col gap-3 sm:flex-row motion-safe:animate-fade-in"
        style={{ animationDelay: "700ms" }}
      >
        <Link
          href="/"
          className="flex-1 bg-chalk py-3 text-center text-[14px] text-night transition-colors duration-300 hover:bg-moon"
        >
          Continue shopping
        </Link>
        <form action={logout} className="flex-1">
          <button
            type="submit"
            className="group relative w-full cursor-pointer overflow-hidden border border-chalk/40 py-3 text-[14px] transition-colors duration-300 hover:text-night"
          >
            <span className="absolute inset-0 translate-y-full bg-moon transition-transform duration-300 group-hover:translate-y-0" />
            <span className="relative">Sign out</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <main className="flex min-h-[85vh] items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_30%,#25385f,#16233b_60%)] px-6 py-24 text-chalk">
      <Suspense
        fallback={<p className="text-[14px] text-chalk/60">Loading…</p>}
      >
        <AccountDetails />
      </Suspense>
    </main>
  );
}
