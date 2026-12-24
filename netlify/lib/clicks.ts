import { getStore } from "@netlify/blobs";

// What a click record can say about who opened the link. Nothing else about
// the visitor is stored: no IP address, location, browser or cookie.
export type Kind = "person" | "bot" | "unknown";

export interface Click {
  day: string; // YYYY-MM-DD in India time
  hour: string; // 00 to 23 in India time
  source: string;
  kind: Kind;
}

// Preview deploys share the site's stores, so they get one of their own.
export function clickStore(deployContext?: string) {
  const name = deployContext === "production" ? "ecip-clicks" : "ecip-clicks-preview";
  return getStore(name);
}

// Netlify sets this header itself and overrides any value a client sends.
// https://docs.netlify.com/build/user-agent-categories/
export function kindOf(request: Request): Kind {
  const purpose = request.headers.get("sec-purpose") ?? request.headers.get("purpose") ?? "";
  if (/prefetch|prerender|preview/i.test(purpose)) return "bot";
  const category = (request.headers.get("netlify-agent-category") ?? "").split(";")[0].trim();
  if (category === "browser") return "person";
  if (category === "" || category === "other") return "unknown";
  return "bot";
}

export function indiaTime(now: Date): { day: string; hour: string } {
  const iso = new Date(now.getTime() + 330 * 60_000).toISOString();
  return { day: iso.slice(0, 10), hour: iso.slice(11, 13) };
}

// One entry per click, so two clicks at the same moment can't overwrite each
// other the way a shared counter would. Everything is in the key.
export function clickKey(click: Click, id: string): string {
  return `${click.day}/${click.source}/${click.kind}/${click.hour}-${id}`;
}

export function parseKey(key: string): Click | null {
  const match = key.match(
    /^(\d{4}-\d{2}-\d{2})\/([a-z0-9-]+)\/(person|bot|unknown)\/(\d{2})-/,
  );
  if (!match) return null;
  return { day: match[1], source: match[2], kind: match[3] as Kind, hour: match[4] };
}
