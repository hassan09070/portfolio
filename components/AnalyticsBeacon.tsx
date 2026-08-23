"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// First-party analytics beacon: one pageview per route change, plus a
// visible-time "duration" event flushed when the tab hides or unloads.
// No cookies of its own, no external service — POSTs to /api/track.

function post(payload: object, useBeacon: boolean) {
  const body = JSON.stringify(payload);
  if (useBeacon && navigator.sendBeacon) {
    navigator.sendBeacon(
      "/api/track",
      new Blob([body], { type: "application/json" })
    );
    return;
  }
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

export default function AnalyticsBeacon() {
  const pathname = usePathname();
  const visibleSince = useRef<number | null>(null);
  const accumulated = useRef(0);
  const currentPath = useRef(pathname);

  // pageview per route change
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    currentPath.current = pathname;
    post(
      { type: "pageview", path: pathname, referrer: document.referrer || undefined },
      false
    );
  }, [pathname]);

  // visible-time accounting, flushed on hide/unload
  useEffect(() => {
    if (document.visibilityState === "visible") {
      visibleSince.current = Date.now();
    }

    const flush = () => {
      if (visibleSince.current !== null) {
        accumulated.current += Date.now() - visibleSince.current;
        visibleSince.current = null;
      }
      const ms = accumulated.current;
      if (ms > 1000 && !currentPath.current.startsWith("/admin")) {
        accumulated.current = 0;
        post(
          { type: "duration", path: currentPath.current, duration_ms: ms },
          true
        );
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
      else visibleSince.current = Date.now();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, []);

  return null;
}
