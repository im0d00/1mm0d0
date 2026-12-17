/**
 * Decap CMS GitHub OAuth Authenticator Cloudflare Worker
 * Strict Identity Verification: Authorized User "im0d00" ONLY
 * Security Hardened: CSRF state cookie verification, strict postMessage origin allowlist,
 * zero arbitrary CORS reflection, and strict CSP/security headers.
 */

const DEFAULT_ALLOWED_ORIGINS = ["https://aimadulislam.dpdns.org"];
const STATE_COOKIE_NAME = "__Host-decap_oauth_state";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const allowedOriginsRaw = env.ALLOWED_ORIGINS || DEFAULT_ALLOWED_ORIGINS.join(",");
    const ALLOWED_ORIGINS = allowedOriginsRaw
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);

    const requestOrigin = request.headers.get("Origin");
    const isAllowedCorsOrigin = requestOrigin && ALLOWED_ORIGINS.includes(requestOrigin);

    const corsHeaders = {
      Vary: "Origin",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      ...(isAllowedCorsOrigin ? { "Access-Control-Allow-Origin": requestOrigin } : {}),
    };

    if (request.method === "OPTIONS") {
      if (!isAllowedCorsOrigin) {
        return new Response(null, { status: 403, headers: { Vary: "Origin" } });
      }
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Internal CMS Admin GitHub Account ONLY (Default: im0d00)
    const allowedRaw = env.ALLOWED_GITHUB_USER || "im0d00";
    const ALLOWED_USERS = allowedRaw
      .split(",")
      .map((u) => u.trim().toLowerCase())
      .filter(Boolean);

    // 1. /auth - Redirect user to GitHub OAuth login with bound CSRF state cookie
    if (url.pathname === "/auth") {
      const clientId = env.GITHUB_CLIENT_ID;
      if (!clientId) {
        return renderHtmlError(
          "Configuration Error: GITHUB_CLIENT_ID environment variable is missing on Cloudflare Worker.",
          500
        );
      }

      const requestedScope = url.searchParams.get("scope") || "repo";
      const scope = /^[a-zA-Z0-9_:, ]+$/.test(requestedScope) ? requestedScope : "repo";
      const state = crypto.randomUUID();

      const githubAuthUrl = new URL("https://github.com/login/oauth/authorize");
      githubAuthUrl.searchParams.set("client_id", clientId);
      githubAuthUrl.searchParams.set("scope", scope);
      githubAuthUrl.searchParams.set("state", state);

      const headers = new Headers({
        Location: githubAuthUrl.toString(),
        "Cache-Control": "no-store",
        "Set-Cookie": `${STATE_COOKIE_NAME}=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
      });

      return new Response(null, { status: 302, headers });
    }

    // 2. /callback - Verify CSRF state, exchange OAuth code, verify GitHub identity
    if (url.pathname === "/callback") {
      const code = url.searchParams.get("code");
      const returnedState = url.searchParams.get("state");
      const cookies = parseCookies(request.headers.get("Cookie") || "");
      const expectedState = cookies[STATE_COOKIE_NAME];

      const clearCookieHeader = `${STATE_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;

      if (!returnedState || !expectedState || !timingSafeEqual(returnedState, expectedState)) {
        return renderHtmlError(
          "Invalid or expired OAuth state parameter. Please restart the CMS login flow.",
          403,
          clearCookieHeader
        );
      }

      if (!code) {
        return renderHtmlError(
          "Missing authorization code in GitHub OAuth response.",
          400,
          clearCookieHeader
        );
      }

      const clientId = env.GITHUB_CLIENT_ID;
      const clientSecret = env.GITHUB_CLIENT_SECRET;

      if (!clientId || !clientSecret) {
        return renderHtmlError(
          "Server Configuration Error: GITHUB_CLIENT_ID or GITHUB_CLIENT_SECRET secret missing on Cloudflare Worker.",
          500,
          clearCookieHeader
        );
      }

      try {
        const oauthEndpoint = env.OAUTH_ENDPOINT || "https://github.com/login/oauth/access_token";
        const tokenResponse = await fetch(oauthEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "User-Agent": "Decap-CMS-Cloudflare-Worker",
          },
          body: JSON.stringify({
            client_id: clientId,
            client_secret: clientSecret,
            code: code,
          }),
        });

        const tokenData = await tokenResponse.json();

        if (tokenData.error || !tokenData.access_token) {
          return renderHtmlError(
            `GitHub OAuth Error: ${tokenData.error_description || tokenData.error || "Failed to retrieve access token"}`,
            400,
            clearCookieHeader
          );
        }

        const accessToken = tokenData.access_token;

        // Fetch authenticated GitHub user profile directly from GitHub API
        const userResponse = await fetch("https://api.github.com/user", {
          headers: {
            Authorization: `token ${accessToken}`,
            "User-Agent": "Decap-CMS-Cloudflare-Worker",
            Accept: "application/vnd.github.v3+json",
          },
        });

        if (!userResponse.ok) {
          return renderHtmlError(
            "Failed to verify authenticated GitHub user profile.",
            401,
            clearCookieHeader
          );
        }

        const userData = await userResponse.json();
        const authenticatedUsername = (userData.login || "").trim().toLowerCase();

        // STRICT IDENTITY AUTHORIZATION CHECK: Reject all users except authorized admin
        if (!ALLOWED_USERS.includes(authenticatedUsername)) {
          console.warn(`Unauthorized CMS access attempt by GitHub user: @${userData.login}`);
          return renderHtmlAccessDenied(userData.login, ALLOWED_ORIGINS, clearCookieHeader);
        }

        return renderDecapSuccessResponse(accessToken, ALLOWED_ORIGINS, clearCookieHeader);
      } catch (err) {
        return renderHtmlError(
          "Authentication failed due to an unexpected upstream error.",
          500,
          clearCookieHeader
        );
      }
    }

    // Default health response (no account enumeration)
    return new Response(
      JSON.stringify({
        status: "online",
        service: "Decap CMS GitHub OAuth Authenticator Worker",
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
          "Referrer-Policy": "no-referrer",
        },
      }
    );
  },
};

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) cookies[key] = val;
  }
  return cookies;
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function securityHtmlHeaders(extraHeaders = {}) {
  return {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    Pragma: "no-cache",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy":
      "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none';",
    ...extraHeaders,
  };
}

/**
 * Render postMessage response for Decap CMS popup window (origin-pinned)
 */
function renderDecapSuccessResponse(token, allowedOrigins, setCookieHeader) {
  const payloadJson = safeJsonForScript({
    token: token,
    provider: "github",
  });
  const originsJson = safeJsonForScript(allowedOrigins);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Authentication Successful — Decap CMS</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #080C1A; color: #F0F4FF; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
    .card { background: #0D1A30; border: 1px solid rgba(0, 212, 255, 0.3); padding: 2.5rem; border-radius: 12px; box-shadow: 0 0 40px rgba(0, 212, 255, 0.15); max-width: 420px; }
    .icon { font-size: 3rem; color: #00FF88; margin-bottom: 1rem; }
    h2 { margin: 0 0 0.5rem 0; color: #00D4FF; font-size: 1.4rem; }
    p { color: #6B7FA3; font-size: 0.9rem; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">✓</div>
    <h2>Authenticated</h2>
    <p>Identity verified successfully. Connecting to Decap CMS dashboard...</p>
  </div>
  <script>
    (function() {
      var allowedOrigins = ${originsJson};
      var payload = ${payloadJson};
      if (!window.opener) return;

      function receiveMessage(e) {
        if (!allowedOrigins.includes(e.origin)) return;
        window.removeEventListener("message", receiveMessage, false);
        window.opener.postMessage(
          "authorization:github:success:" + JSON.stringify(payload),
          e.origin
        );
      }

      window.addEventListener("message", receiveMessage, false);
      allowedOrigins.forEach(function(origin) {
        try {
          window.opener.postMessage("authorizing:github", origin);
        } catch (_) {}
      });
    })();
  </script>
</body>
</html>`;

  const headers = securityHtmlHeaders(setCookieHeader ? { "Set-Cookie": setCookieHeader } : {});
  return new Response(html, { headers });
}

/**
 * Render Access Denied Page for Unauthorized GitHub Users (origin-pinned)
 */
function renderHtmlAccessDenied(username, allowedOrigins, setCookieHeader) {
  const originsJson = safeJsonForScript(allowedOrigins);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Access Denied — Decap CMS</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #080C1A; color: #F0F4FF; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
    .card { background: #0D1A30; border: 1px solid rgba(229, 57, 53, 0.4); padding: 2.5rem; border-radius: 12px; box-shadow: 0 0 40px rgba(229, 57, 53, 0.2); max-width: 440px; }
    .icon { font-size: 3rem; color: #E53935; margin-bottom: 1rem; }
    h2 { margin: 0 0 0.5rem 0; color: #FF4D4D; font-size: 1.4rem; }
    p { color: #94A3B8; font-size: 0.95rem; line-height: 1.5; }
    .user { color: #00D4FF; font-weight: bold; font-family: monospace; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">⛔</div>
    <h2>Access Denied</h2>
    <p>Access denied. The GitHub account <span class="user">@${escapeHtml(username)}</span> is not authorized to access the CMS.</p>
    <p style="font-size: 0.8rem; margin-top: 1.5rem; color: #64748B;">Only the authorized repository administrator is permitted to access Decap CMS.</p>
  </div>
  <script>
    (function() {
      var allowedOrigins = ${originsJson};
      if (!window.opener) return;

      function receiveMessage(e) {
        if (!allowedOrigins.includes(e.origin)) return;
        window.removeEventListener("message", receiveMessage, false);
        window.opener.postMessage(
          'authorization:github:error:{"message":"Access denied. This GitHub account is not authorized to access the CMS."}',
          e.origin
        );
      }

      window.addEventListener("message", receiveMessage, false);
      allowedOrigins.forEach(function(origin) {
        try {
          window.opener.postMessage("authorizing:github", origin);
        } catch (_) {}
      });
    })();
  </script>
</body>
</html>`;

  const headers = securityHtmlHeaders(setCookieHeader ? { "Set-Cookie": setCookieHeader } : {});
  return new Response(html, { status: 403, headers });
}

/**
 * Render Generic HTML Error Response
 */
function renderHtmlError(message, status = 400, setCookieHeader) {
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Authentication Error</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #080C1A; color: #F0F4FF; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; text-align: center; }
    .card { background: #0D1A30; border: 1px solid rgba(255, 183, 0, 0.3); padding: 2rem; border-radius: 12px; max-width: 420px; }
    h2 { margin: 0 0 0.5rem 0; color: #FFB700; font-size: 1.3rem; }
    p { color: #94A3B8; font-size: 0.9rem; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Authentication Error</h2>
    <p>${escapeHtml(message)}</p>
  </div>
</body>
</html>`;

  const headers = securityHtmlHeaders(setCookieHeader ? { "Set-Cookie": setCookieHeader } : {});
  return new Response(html, { status, headers });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
