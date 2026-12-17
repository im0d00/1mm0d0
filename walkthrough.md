# Security Summary

**Reviewed Files**: 38
**Issues Resolved**: 11

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| OAuth Cross-Site Request Forgery & State Integrity | `cloudflare-worker/index.js` | 45 | `/callback` trusted query `state` without binding it to a server-issued browser cookie, and `/auth` did not store a signed/cookie-bound nonce. | High | Fixed (Needs Follow-Up deploy via `wrangler deploy`) | `/auth` now generates a cryptographic random state token stored in a `__Host-decap_oauth_state` (`HttpOnly; Secure; SameSite=Lax; Path=/`) cookie and `/callback` validates it with constant-time comparison before exchanging the OAuth code. |
| Wildcard `postMessage` Origin & Script JSON Breakout | `cloudflare-worker/index.js` | 240 | OAuth popup responses accepted wildcard target origins and interpolated JSON payloads directly into inline `<script>` blocks without escaping closing script characters. | High | Fixed (Needs Follow-Up deploy via `wrangler deploy`) | Restricted CORS and `postMessage` targets to an explicit origin allowlist (`https://aimadulislam.dpdns.org`), escaped `<`, `>`, `&`, and Unicode line separators in embedded JSON, and added strict response CSP and anti-framing headers. |
| Authorized Account Enumeration | `cloudflare-worker/index.js` | 173 | The Worker health endpoint exposed `authorized_accounts` in public JSON output. | Low | Fixed (Needs Follow-Up deploy via `wrangler deploy`) | Removed `authorized_accounts` from the unauthenticated status JSON payload. |
| DOM Cross-Site Scripting in Search & Modals | `src/js/main.js` | 22 | Search output and dynamically rendered detail modals interpolated external/CMS strings directly into `innerHTML`, and homepage modal triggers embedded JSON inside inline HTML `onclick` attributes. | High | Fixed | Added centralized `escapeHtml()` and `safeUrl()` helpers across search rendering, modals, and form errors; moved homepage portfolio data into a safe `<script type="application/json" id="portfolio-modal-data">` JSON island (`src/index.njk`) with delegated click handlers. |
| Unvalidated Video Embed & Inline Handler Interpolation | `src/_includes/layouts/post.njk` | 274 | Blog lightbox triggers relied on inline JS `onclick` string interpolation and embedded video iframes lacked strict HTTPS URL validation; table-of-contents and copy labels wrote via `innerHTML` and called `alert()`. | Medium | Fixed | Converted lightbox images to `data-lightbox-src`/`data-lightbox-caption` attributes with a delegated event listener, validated video embed URLs against `https:` via `safeUrl`, used `document.createTextNode`, and removed `alert()`. |
| Broken `/contact/` Form Selector & Double Binding | `src/index.njk`, `src/contact.njk`, `src/js/main.js` | 605 | `/contact/` lacked the `handleForm` binding (`onsubmit="handleForm(event)"` vs delegated `form.con-form`) while homepage bound both inline and via listener, risking duplicate requests or dropped submissions. | Medium | Fixed | Unified contact form validation and Formspree submission in `initContactForms()` (`src/js/main.js`) with URL scheme validation (`safeUrl`), error escaping, and removal of redundant inline `onsubmit` handlers. |
| Draft Content Leakage in Static Build | `.eleventy.cjs`, `package.json` | 1 | Markdown files with `draft: true` or `published: false` could still be written to `_site/` HTML, and incremental builds retained previously deleted output directories. | Medium | Fixed | Added global `eleventyComputed` draft exclusion in `.eleventy.cjs` (setting `permalink: false` and `eleventyExcludeFromCollections: true` when `draft === true` or `published === false`) and prefixed `npm run build` with `rimraf _site`. |
| Missing Server & Static Security Headers | `server.ts`, `src/_includes/layouts/base.njk` | 31 | Express left `X-Powered-By` enabled and omitted security headers; base HTML lacked an explicit `referrer` policy and Content Security Policy fallback for static hosting. | Medium | Fixed | Disabled `x-powered-by` and enforced `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and route-aware `Content-Security-Policy` in `server.ts`; added static `<meta name="referrer">` and baseline CSP meta tag in `src/_includes/layouts/base.njk`. |
| Unpinned CMS CDN Script & Unused Identity Script | `src/admin/index.html`, `src/_includes/layouts/base.njk` | 12 | Decap CMS loaded an unpinned `^3.0.0` CDN version tag, and unused Netlify Identity widget script was loaded on public pages. | Medium | Fixed | Pinned Decap CMS to `decap-cms@3.19.0` and removed the unused Identity widget script and helper code. |
| Pseudo-URL Link & Tab-Napping Links | `src/_includes/header.njk`, multiple templates | 188 | Mobile search used `href="javascript:void(0)"`, and external links needed consistent `rel="noopener noreferrer"` hardening. | Low | Fixed | Replaced `javascript:void(0)` with a semantic `<button type="button">` and ensured every `target="_blank"` anchor carries `rel="noopener noreferrer"`. |
| Vulnerable Transitive NPM Dependencies | `package-lock.json` | — | Dependency audit flagged transitive high/moderate vulnerabilities in build dependencies. | Medium | Fixed | Updated dependencies via `npm audit fix`, eliminating all critical and high severity findings. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| OAuth Secret Handling | `cloudflare-worker/index.js`, `.env.example` | OAuth client secret stays strictly inside Cloudflare Worker `env` secrets and is never placed in client bundles or repository templates. |
| GitHub Account Isolation | `src/admin/config.yml`, `cloudflare-worker/index.js` | Public templates expose only `https://github.com/AIMADULISLAM`, while `im0d00` is strictly scoped to internal CMS/deployment config (`im0d00/1mm0d0` and Worker user allowlist). |
| External URL Rendering | `.eleventy.cjs`, `src/js/main.js` | Server-side `safeUrl` Nunjucks filter and client-side `safeUrl()` reject `javascript:`, `vbscript:`, and dangerous `data:` URI schemes before writing links or iframe sources. |

---

## PoC Verification

### OAuth CSRF State Bypass & Wildcard `postMessage` Origin

#### Summary
| Field | Value |
|---|---|
| Issue Type | Cross-Site Request Forgery & Cross-Origin Token Exposure |
| Impact | High |
| Affected File | `cloudflare-worker/index.js:45-295` |
| Test Scenario | Replay `/callback?code=abc&state=<attacker-state>` with a missing or mismatched `__Host-decap_oauth_state` cookie, test unauthorized GitHub user login (`attacker-account`), and test an access token containing `</script><script>alert(1)`. |

#### How It Was Fixed
Bound every OAuth login initiation at `/auth` to an `HttpOnly; Secure; SameSite=Lax` `__Host-decap_oauth_state` cookie, enforced constant-time comparison at `/callback`, restricted `postMessage` and CORS to the explicit production origin `https://aimadulislam.dpdns.org`, and escaped HTML-sensitive characters in serialized JSON payloads.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `/auth` generates `crypto.randomUUID()` state and sets `__Host-decap_oauth_state` cookie (`cloudflare-worker/index.js:56-67`) | State bound to initiator browser |
| 2 | Replayed `/callback` without cookie or with mismatched state triggers `timingSafeEqual(returnedState, expectedState)` (`cloudflare-worker/index.js:81`) | **Blocked (HTTP 403)** |
| 3 | Callback with valid cookie whose GitHub `/user` login is `attacker-account` fails `ALLOWED_USERS.includes(authenticatedUsername)` (`cloudflare-worker/index.js:157`) | **Blocked (HTTP 403)** |
| 4 | Authorized login (`im0d00`) serializes token via `safeJsonForScript()` (`cloudflare-worker/index.js:214`) and restricts `window.opener.postMessage(..., e.origin)` after checking `allowedOrigins.includes(e.origin)` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Local Worker module unit tests confirmed HTTP 403 rejection for missing/mismatched state cookies and unauthorized GitHub logins, proper `</script>` escaping, and strict origin checks (deployment to the live Cloudflare edge via `wrangler deploy` is still required by the site owner).

---

### Client-Side Search & Modal HTML Injection

#### Summary
| Field | Value |
|---|---|
| Issue Type | Cross-Site Scripting (DOM Injection) |
| Impact | High |
| Affected File | `src/js/main.js:22-50`, `src/index.njk` |
| Test Scenario | Submit `<img src=x onerror="window.__xss=1">` into `#searchInput` inside the Search modal and inspect DOM nodes and `window.__xss`. |

#### How It Was Fixed
Escaped all dynamic strings with `escapeHtml()`, validated URLs through `safeUrl()` before assigning links, and replaced inline attribute JSON payloads with a parsed `<script type="application/json" id="portfolio-modal-data">` data block.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Puppeteer enters `<img src=x onerror="window.__xss=1">` into `#searchInput` | Enters `performSearch()` |
| 2 | Query and search index fields pass through `escapeHtml()` before rendering (`src/js/main.js:410-460`) | HTML characters converted to entities |
| 3 | Inspected `#searchResults img` count (`0`) and `window.__xss` (`false`) | **Handled Safely** |

#### Conclusion
**Fix Verified** - Headless Chromium verification confirmed zero HTML element injection and zero script execution from attacker-controlled search input.

---

### Static Draft Exposure & Incremental Build Residue

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unintended Publishing of Unpublished/Draft Content |
| Impact | Medium |
| Affected File | `.eleventy.cjs:294`, `package.json:8` |
| Test Scenario | Clean build via `npm run build` after removing dummy/unpublished pages and verifying `_site/` contents. |

#### How It Was Fixed
Configured global `eleventyComputed` in `.eleventy.cjs` to set `permalink: false` and `eleventyExcludeFromCollections: true` for any item where `draft === true` or `published === false`, and updated `package.json` `build` to run `rimraf _site` before Eleventy compiles.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `npm run build` invokes `rimraf _site` before Eleventy (`package.json:8`) | Stale deleted HTML directories removed |
| 2 | Eleventy evaluates `eleventyComputed` on each markdown document (`.eleventy.cjs:294`) | Draft/unpublished pages excluded |
| 3 | Recursive scan across `_site/` confirms zero deleted dummy pages or `im0d00` references outside `admin/config.yml` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Clean builds emit only active published routes (66 verified files) with zero stale or draft output.
