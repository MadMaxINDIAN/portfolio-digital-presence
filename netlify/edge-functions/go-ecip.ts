// Counts a click on /go/ecip/<source>, then opens the ECIP page.
import type { Config, Context } from "@netlify/edge-functions";
import { clickKey, clickStore, indiaTime, kindOf } from "../lib/clicks.ts";
import { ECIP_URL, SKIP_COOKIE, SOURCES } from "../lib/links.ts";

async function record(request: Request, context: Context, source: string) {
  try {
    const click = { ...indiaTime(new Date()), source, kind: kindOf(request) };
    await clickStore(context.deploy?.context).set(clickKey(click, crypto.randomUUID()), "1");
  } catch (error) {
    console.error("Click not counted:", error instanceof Error ? error.message : "unknown error");
  }
}

export default (request: Request, context: Context) => {
  const source = (context.params?.source ?? "").toLowerCase();
  const counted = request.method === "GET" &&
    Object.hasOwn(SOURCES, source) &&
    context.cookies.get(SKIP_COOKIE) !== "1";
  // Runs after the redirect is sent, so counting never slows a visitor down.
  if (counted) context.waitUntil(record(request, context, source));

  return new Response(null, {
    status: 302,
    headers: {
      location: ECIP_URL,
      "cache-control": "no-store", // so a repeat click is counted too
      "x-robots-tag": "noindex",
    },
  });
};

// If this function fails, the redirect in netlify.toml takes over.
export const config: Config = { path: "/go/ecip/:source", onError: "bypass" };
