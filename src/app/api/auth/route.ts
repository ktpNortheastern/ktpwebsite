import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const cookie = "__Host-cms-login";
const cookieOptions = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;
const headers = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };

function failure(status: number) {
  return new NextResponse("CMS login failed. Close this window and retry from /admin.", {
    status, headers,
  });
}

function complete(token: string) {
  // Decap echoes the handshake before it listens for the token.
  const message = "authorization:github:success:" + JSON.stringify({ token, provider: "github" });
  const nonce = randomBytes(16).toString("hex");
  return new NextResponse(`<!doctype html><script nonce="${nonce}">
    const hello = "authorizing:github";
    window.addEventListener("message", (event) => {
      if (event.source !== window.opener || event.origin !== location.origin || event.data !== hello) return;
      window.opener.postMessage(${JSON.stringify(message).replaceAll("<", "\\u003c")}, location.origin);
      window.close();
    });
    window.opener.postMessage(hello, location.origin);
  </script>`, {
    headers: {
      ...headers,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; frame-ancestors 'none'`,
    },
  });
}

export async function GET(request: NextRequest) {
  const { CMS_ORIGIN, CMS_CLIENT_ID, CMS_CLIENT_SECRET, VERCEL_ENV } = process.env;
  if (!CMS_ORIGIN || !CMS_CLIENT_ID || !CMS_CLIENT_SECRET ||
      (VERCEL_ENV && VERCEL_ENV !== "production")) return failure(503);

  const { searchParams: query } = request.nextUrl;
  if (CMS_ORIGIN !== "https://" + request.headers.get("host") ||
      request.nextUrl.protocol !== "https:") return failure(403);

  const client_id = CMS_CLIENT_ID;
  const redirect_uri = CMS_ORIGIN + "/api/auth";
  if (!query.has("state") && !query.has("code") && !query.has("error")) {
    if (query.get("provider") !== "github" || query.get("site_id") !== new URL(CMS_ORIGIN).hostname)
      return failure(400);

    const state = randomBytes(32).toString("hex");
    const verifier = randomBytes(32).toString("hex");
    const url = new URL("https://github.com/login/oauth/authorize");
    url.search = new URLSearchParams({
      client_id, redirect_uri, state, scope: "public_repo",
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
      code_challenge_method: "S256",
    }).toString();
    const response = NextResponse.redirect(url, { headers });
    response.cookies.set(cookie, state + "." + verifier, { ...cookieOptions, maxAge: 600 });
    return response;
  }

  const [state, verifier] = request.cookies.get(cookie)?.value.split(".") ?? [];
  const code = query.get("code");
  if (!state || !verifier || state !== query.get("state") || !code || query.has("error"))
    return failure(403);

  let response: NextResponse;
  try {
    const result = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams({
        client_id, redirect_uri, code, code_verifier: verifier, client_secret: CMS_CLIENT_SECRET,
      }),
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const data = result.ok ? await result.json() : null;
    response = data?.access_token && typeof data.access_token === "string"
      ? complete(data.access_token) : failure(502);
  } catch {
    // Keep provider details and credentials out of error responses and logs.
    response = failure(502);
  }
  response.cookies.set(cookie, "", { ...cookieOptions, maxAge: 0 });
  return response;
}
