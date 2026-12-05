import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const GRAPH_VERSION = "v25.0";

export async function GET(request: Request) {
  const cookieStore = await cookies();

  const state = crypto.randomUUID();
  cookieStore.set("facebook_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 10,
    path: "/",
  });

  const url = new URL(`https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`);
  url.searchParams.set("client_id", process.env.FACEBOOK_APP_ID!);
  url.searchParams.set(
    "redirect_uri",
    new URL("/login/facebook/callback", request.url).toString(),
  );
  url.searchParams.set("state", state);
  url.searchParams.set("scope", "email,public_profile");
  url.searchParams.set("response_type", "code");

  redirect(url.toString());
}
