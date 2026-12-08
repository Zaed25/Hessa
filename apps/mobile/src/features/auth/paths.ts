import type { Href } from "expo-router";
import type { Role, Session } from "../../data/types";

const PUBLIC = [/^\/welcome$/, /^\/join\/[^/]+$/, /^\/demo$/];

/** Screens that belong to one kind of person; the rest (ledger, plans) serve both sides. */
const ROLE_PATHS: Record<Role, RegExp[]> = {
  teacher: [/^\/(day|inbox|students|setup|me|hours)$/, /^\/offerings(\/|$)/, /^\/student\//, /^\/note\//, /^\/plan\/new$/],
  guardian: [/^\/(children|schedule|requests|search)$/, /^\/child\//, /^\/teacher\//, /^\/book\//, /^\/lesson\//, /^\/notes\//],
};

export const isPublicPath = (path: string): boolean => PUBLIC.some((re) => re.test(path));

const pathOnly = (path: string) => path.split("?")[0] ?? "";

/** The role a screen belongs to, or undefined when both sides use it. */
export function roleOfPath(path: string): Role | undefined {
  const p = pathOnly(path);
  return (Object.keys(ROLE_PATHS) as Role[]).find((role) => ROLE_PATHS[role].some((re) => re.test(p)));
}

/** A plain in-app path: letters, digits, - _ / and a simple query. No "//", "\", "..", or schemes. */
const SAFE = /^\/(?!\/)[A-Za-z0-9\-_/]*(\?[A-Za-z0-9\-_=&%.]*)?$/;
const isSafe = (path?: string): path is string => !!path && SAFE.test(path) && !path.includes("..") && pathOnly(path) !== "/welcome";

export const homePath = (role: Role): "/day" | "/children" => (role === "teacher" ? "/day" : "/children");

/** Where each person lands: the page they were opening if it is theirs, else their home. */
export function homeOf(session: Session, next?: string): Href {
  if (!isSafe(next)) return homePath(session.role);
  const owner = roleOfPath(next);
  return owner && owner !== session.role ? homePath(session.role) : (next as Href);
}

/**
 * The path with its query, e.g. "/teacher/t-samer?childId=s-salma", so sign-in returns to the
 * same view. `routeParams` are the route's own [id]-style names: they already sit in the path.
 */
export function withQuery(path: string, params: Record<string, string | string[] | undefined>, routeParams: string[]): string {
  const query = Object.entries(params)
    .filter(([key]) => key !== "next" && !routeParams.includes(key))
    .flatMap(([key, value]) => (Array.isArray(value) ? value : value === undefined ? [] : [value]).map((v) => `${encodeURIComponent(key)}=${encodeURIComponent(v)}`));
  return query.length ? `${path}?${query.join("&")}` : path;
}

/** "[id]" and "[...rest]" segment names from expo-router's segments. */
export const routeParamNames = (segments: string[]): string[] =>
  segments.filter((s) => s.startsWith("[")).map((s) => s.replace(/^\[(\.\.\.)?/, "").replace(/\]$/, ""));
