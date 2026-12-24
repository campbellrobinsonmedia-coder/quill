"use client";

import { useEffect, useRef } from "react";
import type { OutlineCardInfo } from "@/components/editor/scene-navigator";

type Props = {
  cards: OutlineCardInfo[];
  /** Scene numbers by heading id, for the cards that are in the script. */
  sceneNumbers: Map<string, string>;
  /** The card for the scene being written. */
  currentId: string | null;
  /** A card being looked at in place of the current one. */
  peekId: string | null;
  onPick: (cardId: string) => void;
};

/** Every card on the Plan board as thumbnails in story order, to flip through while writing. */
export function SceneCardDeck({ cards, sceneNumbers, currentId, peekId, onPick }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  // Cards under an archived beat are off the board, so they're left off here too.
  const shown = cards.filter((c) => !c.archived);

  // Follow the writing: keep the current scene's card in view. Only the strip
  // itself is scrolled, so the page never moves.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>(`[data-card="${currentId}"]`);
    if (!list || !item) return;
    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [currentId]);

  return (
    <nav
      aria-label="All cards"
      className="shrink-0 border-b border-neutral-200 bg-neutral-100 sm:order-last sm:border-b-0 sm:border-t dark:border-neutral-800 dark:bg-black"
    >
      {shown.length === 0 ? (
        <p className="px-4 py-3 text-xs text-neutral-500 sm:px-6">No cards on the Plan board yet.</p>
      ) : (
        <ul
          ref={listRef}
          // A mouse wheel only scrolls up and down, so turn that sideways.
          onWheel={(e) => {
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY;
          }}
          className="relative flex gap-2 overflow-x-auto overscroll-x-contain px-4 py-2 [scrollbar-width:thin] sm:px-6"
        >
          {shown.map((card) => {
            const number = card.linkedSceneId ? sceneNumbers.get(card.linkedSceneId) : undefined;
            const current = card.id === currentId;
            const peeked = card.id === peekId;
            const where = number ? `Scene ${number}` : "Not in script";
            const note = card.parked ? "Set aside" : card.gap ? "Gap" : current ? "Writing" : null;
            return (
              <li key={card.id} data-card={card.id} className="w-32 shrink-0 sm:w-40">
                <button
                  type="button"
                  aria-current={current || undefined}
                  aria-pressed={peeked}
                  title={card.title}
                  // Keep the caret in the script.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onPick(card.id)}
                  className={`flex h-16 w-full flex-col overflow-hidden rounded-md border bg-white p-2 text-left sm:h-24 dark:bg-neutral-900 ${
                    current
                      ? "border-neutral-900 ring-1 ring-neutral-900 dark:border-white dark:ring-white"
                      : peeked
                        ? "border-neutral-500 ring-1 ring-neutral-500"
                        : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
                  } ${card.gap ? "border-dashed" : ""} ${card.parked ? "opacity-50" : ""}`}
                >
                  <span className="truncate text-[10px] uppercase tracking-wide text-neutral-500">
                    {[where, note].filter(Boolean).join(" · ")}
                  </span>
                  <span className="mt-0.5 line-clamp-2 shrink-0 text-xs font-medium leading-tight">
                    {card.title}
                  </span>
                  {card.summary && (
                    <span className="mt-1 hidden text-[11px] leading-tight text-neutral-500 sm:line-clamp-2">
                      {card.summary}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </nav>
  );
}
