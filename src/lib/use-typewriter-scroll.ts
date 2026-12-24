"use client";

import { useEffect, type RefObject } from "react";

// How far down the visible writing area the line being typed is held: below
// the middle, so there's plenty of what was just written above it.
const LINE_POSITION = 0.6;

const MIRRORED = [
  "font",
  "letterSpacing",
  "textTransform",
  "textAlign",
  "textIndent",
  "lineHeight",
  "padding",
  "borderWidth",
  "boxSizing",
  "wordBreak",
  "overflowWrap",
] as const;

// A textarea doesn't say where its caret is, so the text before it is laid
// out again in a hidden copy and measured there.
function caretMiddle(field: HTMLTextAreaElement): number {
  const style = getComputedStyle(field);
  const mirror = document.createElement("div");
  for (const property of MIRRORED) mirror.style[property] = style[property];
  Object.assign(mirror.style, {
    position: "absolute",
    top: "0",
    left: "-9999px",
    visibility: "hidden",
    whiteSpace: "pre-wrap",
    width: `${field.offsetWidth}px`,
  });
  mirror.textContent = field.value.slice(0, field.selectionEnd);
  const marker = document.createElement("span");
  marker.textContent = "\u200b";
  mirror.appendChild(marker);
  document.body.appendChild(mirror);
  const middle = marker.offsetTop + marker.offsetHeight / 2;
  mirror.remove();
  return middle;
}

/**
 * Keeps the line being written at a steady height, like paper moving through a
 * typewriter. The scrolling ancestor is marked with `data-editor-scroll`.
 * `revision` is anything that changes when the text does.
 */
export function useTypewriterScroll(
  containerRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  revision: unknown
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!enabled || !container) return;
    let frame = 0;

    function centre() {
      const field = document.activeElement;
      if (!(field instanceof HTMLTextAreaElement) || !container!.contains(field)) return;
      // Leave a drag or shift-arrow selection where it is.
      if (field.selectionStart !== field.selectionEnd) return;
      const scroller = field.closest<HTMLElement>("[data-editor-scroll]");
      if (!scroller) return;

      const box = field.getBoundingClientRect();
      // The page is scaled to fit, so measurements inside it are too.
      const scale = field.offsetHeight ? box.height / field.offsetHeight : 1;
      const view = scroller.getBoundingClientRect();
      // An on-screen keyboard covers the bottom of the area without resizing it.
      const viewport = window.visualViewport;
      const bottom = viewport
        ? Math.min(view.bottom, viewport.offsetTop + viewport.height)
        : view.bottom;
      const target = view.top + (bottom - view.top) * LINE_POSITION;
      const delta = box.top + caretMiddle(field) * scale - target;
      if (Math.abs(delta) < 2) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      scroller.scrollBy({ top: delta, behavior: still ? "auto" : "smooth" });
    }

    function schedule() {
      cancelAnimationFrame(frame);
      // Two frames: one for React to update, one for the fields to resize.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(centre);
      });
    }

    const events = ["focusin", "input", "keyup", "pointerup"] as const;
    for (const name of events) container.addEventListener(name, schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    // Re-centre when the writing area changes size, such as the card strip opening.
    const scroller = container.closest("[data-editor-scroll]");
    const resized = new ResizeObserver(schedule);
    if (scroller) resized.observe(scroller);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      for (const name of events) container.removeEventListener(name, schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
    };
  }, [containerRef, enabled, revision]);
}
