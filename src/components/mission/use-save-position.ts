"use client";

import { useEffect, useRef } from "react";
import type { MissionPosition } from "@/lib/mission-position";

/** Waits for a pause, so typing an answer does not send a request per key. */
const DELAY_MS = 400;

/** Saves where the learner is, so closing the window never loses the mission. Null means nothing to save. */
export function useSavePosition(slug: string, position: MissionPosition | null) {
  const body = position && JSON.stringify({ slug, ...position });
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    if (!body) return;
    function send() {
      if (lastSent.current === body) return;
      lastSent.current = body;
      // keepalive lets the request finish even if the window is closing.
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {
        lastSent.current = null; // Offline: the next change tries again.
      });
    }
    const onVisibility = () => {
      if (document.visibilityState === "hidden") send();
    };
    const timer = setTimeout(send, DELAY_MS);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [body]);
}
