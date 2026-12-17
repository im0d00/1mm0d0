import express from "express";
import path from "path";
import { spawn } from "child_process";
import fs from "fs";

const app = express();
const PORT = 3000;
const HOST = "0.0.0.0";

app.disable("x-powered-by");

const sitePath = path.join(process.cwd(), "_site");

if (!fs.existsSync(sitePath)) {
  fs.mkdirSync(sitePath, { recursive: true });
}

if (process.env.NODE_ENV !== "production") {
  console.log("Starting Eleventy in watch mode...");
  const eleventy = spawn("npx", ["eleventy", "--watch", "--config=.eleventy.cjs"], {
    stdio: "inherit",
    shell: true,
  });

  eleventy.on("error", (err) => {
    console.error("Eleventy watcher error:", err);
  });
}

app.set("trust proxy", 1);

// Baseline security headers for Express-served previews and Node server
app.use((req, res, next) => {
  const rawHost = String(req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
  const hostname = rawHost.split(":")[0];
  const isCustomProdDomain = hostname === "aimadulislam.dpdns.org" || hostname === "www.aimadulislam.dpdns.org";

  res.setHeader("X-Content-Type-Options", "nosniff");
  if (isCustomProdDomain) {
    res.setHeader("X-Frame-Options", "DENY");
  }
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=(), payment=(), usb=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");

  const frameAncestors = isCustomProdDomain
    ? "frame-ancestors 'none';"
    : "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com https://*.usercontent.goog http://localhost:* http://127.0.0.1:*;";

  const isAdmin = req.path.startsWith("/admin");
  const csp = isAdmin
    ? `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://unpkg.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data: blob: https:; connect-src 'self' https://api.github.com https://decap-oauth.aikhanpma.workers.dev https://unpkg.com; object-src 'none'; base-uri 'self'; ${frameAncestors}`
    : `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' data: https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data: https:; connect-src 'self' https://formspree.io; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com; form-action 'self' https://formspree.io; object-src 'none'; base-uri 'self'; ${frameAncestors}`;

  res.setHeader("Content-Security-Policy", csp);
  next();
});

app.use(express.static(sitePath));

app.use((req, res) => {
  const notFoundHtml = path.join(sitePath, "404.html");
  const notFoundPath = path.join(sitePath, "404", "index.html");
  if (fs.existsSync(notFoundHtml)) {
    res.status(404).sendFile(notFoundHtml);
  } else if (fs.existsSync(notFoundPath)) {
    res.status(404).sendFile(notFoundPath);
  } else {
    res.status(404).send("404 - Page Not Found");
  }
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
