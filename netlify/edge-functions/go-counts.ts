// The private counts page at /go/counts, and the switch that stops counting
// clicks from the browser it is pressed in.
import type { Config, Context } from "@netlify/edge-functions";
import { type Click, clickStore, indiaTime, parseKey } from "../lib/clicks.ts";
import { SKIP_COOKIE, SOURCES } from "../lib/links.ts";

declare const Netlify: { env: { get(name: string): string | undefined } };

const PRIVATE = {
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "referrer-policy": "same-origin",
  "x-content-type-options": "nosniff",
};

async function sameText(a: string, b: string): Promise<boolean> {
  const digest = async (text: string) =>
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let difference = 0;
  for (let i = 0; i < x.length; i++) difference |= x[i] ^ y[i];
  return difference === 0;
}

function givenPassword(request: Request): string | null {
  const [scheme, value] = (request.headers.get("authorization") ?? "").split(" ");
  if (scheme?.toLowerCase() !== "basic" || !value) return null;
  try {
    const bytes = Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
    const text = new TextDecoder().decode(bytes);
    return text.includes(":") ? text.slice(text.indexOf(":") + 1) : null;
  } catch {
    return null;
  }
}

function page(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${title}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/site.css">
<style>
table { width: 100%; border-collapse: collapse; margin: 0 0 8px; font-variant-numeric: tabular-nums; }
th, td { padding: 8px 10px; border-bottom: 1px solid var(--border); text-align: right; }
th:first-child, td:first-child { text-align: left; }
th { color: var(--text-dim); font-size: 14px; font-weight: 600; }
.scroll { overflow-x: auto; }
.note { color: var(--text-dim); font-size: 15px; }
button { font: inherit; padding: 8px 14px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface); color: var(--text); cursor: pointer; }
</style>
</head>
<body><main class="wrap">${body}</main></body>
</html>`;
}

function table(rows: string[][]): string {
  const [head, ...rest] = rows;
  return `<div class="scroll"><table><thead><tr>${
    head.map((cell) => `<th scope="col">${cell}</th>`).join("")
  }</tr></thead><tbody>${
    rest.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")
  }</tbody></table></div>`;
}

export function countsPage(clicks: Click[], skipping: boolean, today: string): string {
  const ids = Object.keys(SOURCES);
  const count = (test: (click: Click) => boolean) => String(clicks.filter(test).length);

  const totals = [
    ["Link", "People", "Bots", "Not sure"],
    ...ids.map((id) => [
      SOURCES[id],
      count((c) => c.source === id && c.kind === "person"),
      count((c) => c.source === id && c.kind === "bot"),
      count((c) => c.source === id && c.kind === "unknown"),
    ]),
  ];

  const days = [...new Set(clicks.filter((c) => c.kind === "person").map((c) => c.day))]
    .sort().reverse().slice(0, 60);
  const byDay = [
    ["Day", ...ids.map((id) => SOURCES[id])],
    ...days.map((day) => [
      day === today ? `${day} (today)` : day,
      ...ids.map((id) =>
        count((c) => c.day === day && c.source === id && c.kind === "person")
      ),
    ]),
  ];

  return page(
    "ECIP link clicks",
    `<h1>ECIP link clicks</h1>
${table(totals)}
<p class="note">Bots include the fetchers that build link previews. Repeat clicks count each time.</p>
<h2>People by day</h2>
${days.length ? table(byDay) : "<p>No clicks yet.</p>"}
<p class="note">Days are in India time.</p>
<h2>This browser</h2>
<form method="post"><p>${
      skipping ? "Clicks from this browser are not counted." : "Clicks from this browser are counted."
    }</p><button name="skip" value="${skipping ? "0" : "1"}">${
      skipping ? "Count this browser again" : "Stop counting this browser"
    }</button></form>`,
  );
}

export default async (request: Request, context: Context) => {
  const html = { ...PRIVATE, "content-type": "text/html; charset=utf-8" };
  const password = Netlify.env.get("COUNTS_PASSWORD");
  if (!password) {
    return new Response(page("Locked", "<h1>Locked</h1><p>No password has been set yet.</p>"), {
      status: 503,
      headers: html,
    });
  }

  const given = givenPassword(request);
  if (given === null || !(await sameText(given, password))) {
    return new Response(page("Password needed", "<h1>Password needed</h1>"), {
      status: 401,
      headers: { ...html, "www-authenticate": 'Basic realm="ECIP link clicks", charset="UTF-8"' },
    });
  }

  if (request.method === "POST") {
    if (request.headers.get("origin") !== new URL(request.url).origin) {
      return new Response("Forbidden", { status: 403, headers: PRIVATE });
    }
    const skip = (await request.formData()).get("skip") === "1";
    return new Response(null, {
      status: 303,
      headers: {
        ...PRIVATE,
        location: "/go/counts",
        "set-cookie": `${SKIP_COOKIE}=${skip ? "1" : ""}; Path=/go; Max-Age=${
          skip ? 34_560_000 : 0
        }; Secure; HttpOnly; SameSite=Lax`,
      },
    });
  }

  const clicks: Click[] = [];
  for await (const listing of clickStore(context.deploy?.context).list({ paginate: true })) {
    for (const { key } of listing.blobs) {
      const click = parseKey(key);
      if (click) clicks.push(click);
    }
  }
  const skipping = context.cookies.get(SKIP_COOKIE) === "1";
  return new Response(countsPage(clicks, skipping, indiaTime(new Date()).day), { headers: html });
};

export const config: Config = { path: "/go/counts", method: ["GET", "POST"] };
