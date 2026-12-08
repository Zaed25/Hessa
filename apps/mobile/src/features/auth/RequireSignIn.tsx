import { router, useGlobalSearchParams, usePathname, useRootNavigationState, useSegments } from "expo-router";
import { useEffect, type ReactNode } from "react";
import { View } from "react-native";
import { useDemo } from "../../data/provider";
import { homePath, isPublicPath, roleOfPath, routeParamNames, withQuery } from "./paths";

/**
 * Every screen but the door, an invite link and the demo panel needs someone signed in, and
 * one-sided screens need the right side. Until that holds the screen stays hidden, so a deep
 * link never shows data. The navigator itself stays mounted (unmounting it breaks navigation),
 * which is also why sign-in can return to the page that was asked for. The server must still
 * refuse the data itself (see repositories.ts).
 */
export function RequireSignIn({ children }: { children: ReactNode }) {
  const { signedIn, session } = useDemo();
  const path = usePathname();
  const params = useGlobalSearchParams();
  const segments = useSegments();
  const ready = !!useRootNavigationState()?.key;
  const owner = roleOfPath(path);
  const signedOut = !signedIn && !isPublicPath(path);
  const wrongSide = signedIn && owner !== undefined && owner !== session.role;
  useEffect(() => {
    if (!ready) return;
    if (signedOut) router.replace({ pathname: "/welcome", params: path === "/" ? {} : { next: withQuery(path, params, routeParamNames(segments)) } });
    else if (wrongSide) router.replace(homePath(session.role));
  }, [ready, signedOut, wrongSide, path, params, segments, session.role]);
  return <View style={{ flex: 1, display: signedOut || wrongSide ? "none" : "flex" }}>{children}</View>;
}
