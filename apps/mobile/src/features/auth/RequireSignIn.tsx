import { router, useGlobalSearchParams, usePathname, useRootNavigationState } from "expo-router";
import { useEffect, type ReactNode } from "react";
import { useDemo } from "../../data/provider";
import { isPublicPath, withQuery } from "./paths";

/**
 * Every screen but the door, an invite link and the demo panel needs someone signed in.
 * It navigates instead of swapping the tree, so the navigator stays mounted and sign-in can
 * return to the page that was asked for.
 */
export function RequireSignIn({ children }: { children: ReactNode }) {
  const { signedIn } = useDemo();
  const path = usePathname();
  const params = useGlobalSearchParams();
  const ready = !!useRootNavigationState()?.key;
  const blocked = ready && !signedIn && !isPublicPath(path);
  useEffect(() => {
    if (blocked) router.replace({ pathname: "/welcome", params: path === "/" ? {} : { next: withQuery(path, params) } });
  }, [blocked, path, params]);
  return children;
}
