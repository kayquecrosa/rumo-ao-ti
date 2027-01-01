"use client";

import { useEffect } from "react";

const TICK_MS = 5_000;
/** Without any touch, key or scroll for this long, the clock stops. */
const IDLE_MS = 2 * 60_000;
const SEND_EVERY_SECONDS = 60;
const MAX_PENDING_SECONDS = 120;

/**
 * Counts study time only while the page is visible and being used.
 * It sends nothing while idle, so a forgotten tab never keeps the server awake.
 */
export function ActivityTracker() {
  useEffect(() => {
    let lastInteraction = Date.now();
    let lastTick = Date.now();
    let pending = 0;

    const onInteraction = () => {
      lastInteraction = Date.now();
    };

    function count() {
      const now = Date.now();
      const isActive = document.visibilityState === "visible" && now - lastInteraction < IDLE_MS;
      // A phone that was locked wakes up with a huge gap: only a normal tick counts.
      if (isActive) pending += Math.min(now - lastTick, TICK_MS * 2) / 1000;
      lastTick = now;
    }

    function send() {
      const seconds = Math.min(Math.round(pending), MAX_PENDING_SECONDS);
      if (seconds < 1) return;
      pending = 0;
      // keepalive lets the request finish even if the page is closing.
      fetch("/api/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seconds }),
        keepalive: true,
      }).catch(() => {
        pending = Math.min(pending + seconds, MAX_PENDING_SECONDS); // Offline: try again later.
      });
    }

    const timer = setInterval(() => {
      count();
      if (pending >= SEND_EVERY_SECONDS) send();
    }, TICK_MS);

    function onVisibility() {
      if (document.visibilityState === "hidden") {
        // The tab is already hidden here, so the last seconds are added by hand.
        if (Date.now() - lastInteraction < IDLE_MS) pending += Math.min(Date.now() - lastTick, TICK_MS * 2) / 1000;
        send();
      } else {
        lastInteraction = Date.now();
      }
      lastTick = Date.now();
    }

    const events = ["pointerdown", "pointermove", "keydown", "scroll", "input"] as const;
    for (const name of events) window.addEventListener(name, onInteraction, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      count();
      send();
      clearInterval(timer);
      for (const name of events) window.removeEventListener(name, onInteraction);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return null;
}
