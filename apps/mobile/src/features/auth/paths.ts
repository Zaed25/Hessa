import type { Href } from "expo-router";
import type { Session } from "../../data/types";

const PUBLIC = [/^\/welcome$/, /^\/join\/[^/]+$/, /^\/demo$/];

export const isPublicPath = (path: string): boolean => PUBLIC.some((re) => re.test(path));

/** The path with its query, e.g. "/teacher/t-samer?childId=s-salma", so sign-in returns to the same view. */
export function withQuery(path: string, params: Record<string, string | string[] | undefined>): string {
  const query = Object.entries(params)
    // Route params ([id]) come back here too; they already sit in the path, so they are dropped.
    .filter(([key, value]) => typeof value === "string" && !path.includes(value) && key !== "next")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value as string)}`);
  return query.length ? `${path}?${query.join("&")}` : path;
}

/** Only a path inside the app, never another site ("//x" or "https:"), is followed after sign-in. */
const isInternal = (path?: string): path is string => !!path && path.startsWith("/") && !path.startsWith("//") && path !== "/welcome";

/** Where each person lands: the page they were opening, else their home. */
export function homeOf(session: Session, next?: string): Href {
  if (isInternal(next)) return next as Href;
  return session.role === "teacher" ? "/day" : "/children";
}
