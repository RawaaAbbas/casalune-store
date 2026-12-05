import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pool } from "../../../lib/db";
import { createSession } from "../../../lib/session";

const GRAPH_VERSION = "v25.0";

async function getFacebookProfile(code: string, redirectUri: string) {
  try {
    const tokenUrl = new URL(
      `https://graph.facebook.com/${GRAPH_VERSION}/oauth/access_token`,
    );
    tokenUrl.searchParams.set("client_id", process.env.FACEBOOK_APP_ID!);
    tokenUrl.searchParams.set(
      "client_secret",
      process.env.FACEBOOK_APP_SECRET!,
    );
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("code", code);

    const tokenRes = await fetch(tokenUrl);
    if (!tokenRes.ok) return null;
    const { access_token } = (await tokenRes.json()) as {
      access_token?: string;
    };
    if (!access_token) return null;

    const profileUrl = new URL(
      `https://graph.facebook.com/${GRAPH_VERSION}/me`,
    );
    profileUrl.searchParams.set("fields", "id,email");
    profileUrl.searchParams.set("access_token", access_token);

    const profileRes = await fetch(profileUrl);
    if (!profileRes.ok) return null;
    return (await profileRes.json()) as { id: string; email?: string };
  } catch (error) {
    console.error("facebook login failed:", (error as Error).message);
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  const cookieStore = await cookies();
  const savedState = cookieStore.get("facebook_oauth_state")?.value;
  cookieStore.delete("facebook_oauth_state");

  if (!code || !state || !savedState || state !== savedState) {
    redirect("/login?error=facebook");
  }

  const redirectUri = new URL(
    "/login/facebook/callback",
    request.url,
  ).toString();
  const profile = await getFacebookProfile(code, redirectUri);
  if (!profile) redirect("/login?error=facebook");

  const linked = await pool.query(
    "SELECT user_id FROM oauth_accounts WHERE provider = 'facebook' AND provider_user_id = $1",
    [profile.id],
  );
  let userId: number | null = linked.rows[0]?.user_id ?? null;

  if (!userId) {
    const email = profile.email?.trim().toLowerCase();
    if (!email) redirect("/login?error=no-email");

    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
      email,
    ]);
    if (existing.rows[0]) redirect("/login?error=email-exists");

    try {
      const created = await pool.query(
        `WITH new_user AS (
           INSERT INTO users (email) VALUES ($1) RETURNING id
         )
         INSERT INTO oauth_accounts (provider, provider_user_id, user_id)
         SELECT 'facebook', $2::text, id FROM new_user
         RETURNING user_id`,
        [email, profile.id],
      );
      userId = created.rows[0].user_id;
    } catch (error) {
      console.error("facebook signup failed:", (error as Error).message);
    }
  }

  if (!userId) redirect("/login?error=facebook");

  await createSession(userId);
  redirect("/account");
}
