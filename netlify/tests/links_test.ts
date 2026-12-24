import assert from "node:assert/strict";
import { BlobsServer } from "@netlify/blobs/server";
import goCounts from "../edge-functions/go-counts.ts";
import goEcip from "../edge-functions/go-ecip.ts";
import { clickStore, indiaTime, kindOf, parseKey } from "../lib/clicks.ts";
import { ECIP_URL } from "../lib/links.ts";

const SITE = "https://example.test";
let password: string | undefined;
(globalThis as any).Netlify = {
  env: { get: (name: string) => name === "COUNTS_PASSWORD" ? password : Deno.env.get(name) },
};

const test = (name: string, fn: () => void | Promise<void>) =>
  Deno.test({ name, fn, sanitizeOps: false, sanitizeResources: false });

async function withStore(run: () => Promise<void>) {
  password = "correct horse";
  const directory = await Deno.makeTempDir();
  const server = new BlobsServer({ directory, token: "t", logger: () => {} });
  const { port } = await server.start();
  Deno.env.set(
    "NETLIFY_BLOBS_CONTEXT",
    btoa(JSON.stringify({ edgeURL: `http://localhost:${port}`, token: "t", siteID: "s" })),
  );
  try {
    await run();
  } finally {
    server.stop(); // not awaited: it would wait 90 s for idle connections to close
  }
}

async function click(source: string, headers: Record<string, string> = {}, method = "GET", cookie = "") {
  const waiting: Promise<unknown>[] = [];
  const response = await (goEcip as any)(
    new Request(`${SITE}/go/ecip/${source}`, { headers, method }),
    {
      params: { source },
      deploy: { context: "production" },
      cookies: { get: () => cookie },
      waitUntil: (p: Promise<unknown>) => waiting.push(p),
    },
  );
  await Promise.all(waiting);
  return response as Response;
}

const counts = (request: Request, cookie = "") =>
  (goCounts as any)(request, {
    deploy: { context: "production" },
    cookies: { get: () => cookie },
  }) as Promise<Response>;

const login = (text: string) => ({ authorization: `Basic ${btoa(`any:${text}`)}` });
const keys = async () => (await clickStore("production").list()).blobs.map((b) => b.key);

test("each link redirects, counts once, and stores only link, day, hour and kind", () =>
  withStore(async () => {
    for (const source of ["linkedin", "github", "resume"]) {
      const response = await click(source, {
        "netlify-agent-category": "browser",
        "user-agent": "SecretAgent/1.0",
        "x-nf-client-connection-ip": "203.0.113.9",
      });
      assert.equal(response.status, 302);
      assert.equal(response.headers.get("location"), ECIP_URL);
      assert.equal(response.headers.get("cache-control"), "no-store");
      assert.equal(response.headers.get("set-cookie"), null);
    }
    const stored = await keys();
    assert.equal(stored.length, 3);
    for (const key of stored) {
      assert.match(key, /^\d{4}-\d\d-\d\d\/(linkedin|github|resume)\/person\/\d\d-[0-9a-f-]{36}$/);
      assert.equal(await clickStore("production").get(key), "1");
    }
  }));

test("20 clicks at once are all kept", () =>
  withStore(async () => {
    await Promise.all(Array.from({ length: 20 }, () => click("linkedin")));
    assert.equal((await keys()).length, 20);
  }));

test("unknown endings, HEAD requests and skipped browsers redirect uncounted", () =>
  withStore(async () => {
    for (const r of [await click("nope"), await click("constructor"), await click("github", {}, "HEAD"), await click("github", {}, "GET", "1")]) {
      assert.equal(r.headers.get("location"), ECIP_URL);
    }
    assert.equal((await keys()).length, 0);
  }));

test("a store failure never blocks the redirect", async () => {
  Deno.env.set("NETLIFY_BLOBS_CONTEXT", btoa("{}"));
  const original = console.error;
  console.error = () => {};
  try {
    assert.equal((await click("linkedin")).status, 302);
  } finally {
    console.error = original;
  }
});

test("previews and bots are told apart from people", () => {
  const kind = (h: Record<string, string>) => kindOf(new Request(SITE, { headers: h }));
  assert.equal(kind({ "netlify-agent-category": "browser" }), "person");
  assert.equal(kind({ "netlify-agent-category": "page-preview;general" }), "bot");
  assert.equal(kind({ "netlify-agent-category": "crawler;social" }), "bot");
  assert.equal(kind({ "netlify-agent-category": "none" }), "bot");
  assert.equal(kind({ "netlify-agent-category": "other" }), "unknown");
  assert.equal(kind({}), "unknown");
  assert.equal(kind({ "netlify-agent-category": "browser", "sec-purpose": "prefetch" }), "bot");
});

test("days roll over at midnight in India", () => {
  assert.deepEqual(indiaTime(new Date("2026-12-24T18:29:59Z")), { day: "2026-12-24", hour: "23" });
  assert.deepEqual(indiaTime(new Date("2026-12-24T18:30:00Z")), { day: "2026-12-25", hour: "00" });
  assert.equal(parseKey("junk"), null);
});

test("the counts page is locked until a password is set, and needs it after", () =>
  withStore(async () => {
    const url = `${SITE}/go/counts`;
    password = undefined;
    assert.equal((await counts(new Request(url, { headers: login("") }))).status, 503);
    password = "correct horse";
    assert.equal((await counts(new Request(url))).status, 401);
    assert.equal((await counts(new Request(url, { headers: login("wrong") }))).status, 401);
    await click("linkedin", { "netlify-agent-category": "browser" });
    await click("linkedin", { "netlify-agent-category": "page-preview" });
    const response = await counts(new Request(url, { headers: login("correct horse") }));
    assert.equal(response.status, 200);
    assert.match(response.headers.get("x-robots-tag")!, /noindex/);
    assert.match(await response.text(), /<td>LinkedIn<\/td><td>1<\/td><td>1<\/td><td>0<\/td>/);
  }));

test("the skip switch needs the password and our own page", () =>
  withStore(async () => {
    const post = (headers: Record<string, string>) =>
      counts(new Request(`${SITE}/go/counts`, { method: "POST", headers, body: new URLSearchParams({ skip: "1" }) }));
    assert.equal((await post({ origin: SITE })).status, 401);
    assert.equal((await post({ ...login("correct horse"), origin: "https://evil.test" })).status, 403);
    const ok = await post({ ...login("correct horse"), origin: SITE });
    assert.equal(ok.status, 303);
    assert.match(ok.headers.get("set-cookie")!, /^skip_count=1; Path=\/go; .*Secure; HttpOnly/);
  }));
