import type { Href } from "expo-router";
import type { Role, Session } from "../../data/types";

const PUBLIC = [/^\/welcome$/, /^\/join\/[^/]+$/, /^\/demo$/];

/** What a family uses, whether a guardian books for a child or a student books for themself (PRD §20). */
const FAMILY = [/^\/(schedule|requests|search)$/, /^\/teacher\//, /^\/book\//, /^\/lesson\//, /^\/notes\//];

/** Screens that belong to some kinds of person; the rest (ledger, plans) serve everyone. */
const ROLE_PATHS: Record<Role, RegExp[]> = {
  teacher: [/^\/(day|inbox|students|setup|me|hours)$/, /^\/offerings(\/|$)/, /^\/student\//, /^\/note\//, /^\/plan\/new$/],
  guardian: [/^\/children$/, /^\/child\//, ...FAMILY],
  student: [/^\/my-guardian$/, ...FAMILY],
};

export const isPublicPath = (path: string): boolean => PUBLIC.some((re) => re.test(path));

const pathOnly = (path: string) => path.split("?")[0] ?? "";

/** The roles a screen belongs to; empty when everyone signed in uses it. */
export function rolesOfPath(path: string): Role[] {
  const p = pathOnly(path);
  return (Object.keys(ROLE_PATHS) as Role[]).filter((role) => ROLE_PATHS[role].some((re) => re.test(p)));
}

export function canOpen(role: Role, path: string): boolean {
  const roles = rolesOfPath(path);
  return roles.length === 0 || roles.includes(role);
}

/** A plain in-app path: letters, digits, - _ / and a simple query. No "//", "\", "..", or schemes. */
const SAFE = /^\/(?!\/)[A-Za-z0-9\-_/]*(\?[A-Za-z0-9\-_=&%.]*)?$/;
const isSafe = (path?: string): path is string => !!path && SAFE.test(path) && !path.includes("..") && pathOnly(path) !== "/welcome";

const HOMES = { teacher: "/day", guardian: "/children", student: "/schedule" } as const;
export const homePath = (role: Role): (typeof HOMES)[Role] => HOMES[role];

/** Where each person lands: the page they were opening if it is theirs, else their home. */
export function homeOf(session: Session, next?: string): Href {
  if (!isSafe(next)) return homePath(session.role);
  return canOpen(session.role, next) ? (next as Href) : homePath(session.role);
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
