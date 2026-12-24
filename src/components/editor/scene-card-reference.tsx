"use client";

import { useState } from "react";
import { STATUS_LABELS, effectiveStatus } from "@/lib/plan-progress";
import type { ScenePages } from "@/lib/draft-content";
import type { OutlineCardInfo } from "@/components/editor/scene-navigator";

type Props = {
  heading: string | null;
  sceneNumber: string | undefined;
  card: OutlineCardInfo | null;
  stats: ScenePages | undefined;
  nextTitle: string | null;
  onAddCard: () => Promise<void>;
  /** Set when showing a card picked from the strip, not the scene being written. */
  peek?: { onClose: () => void; onGo: (() => void) | null };
};

function AddCard({ onAddCard }: { onAddCard: () => Promise<void> }) {
  const [adding, setAdding] = useState(false);
  return (
    <button
      type="button"
      disabled={adding}
      // Keep the caret in the script.
      onMouseDown={(e) => e.preventDefault()}
      onClick={async () => {
        setAdding(true);
        try {
          await onAddCard();
        } finally {
          setAdding(false);
        }
      }}
      className="mt-2 rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-50 disabled:opacity-60 dark:border-neutral-700 dark:hover:bg-neutral-800"
    >
      {adding ? "Adding…" : "+ Add a card for this scene"}
    </button>
  );
}

function CardBody({ heading, card, stats, onAddCard }: Props) {
  if (!card) {
    return (
      <div className="text-neutral-500">
        <p>{heading ? "No card for this scene yet." : "Start a scene heading to see its card."}</p>
        {heading && <AddCard onAddCard={onAddCard} />}
      </div>
    );
  }
  const status = effectiveStatus(card.status, stats);
  return (
    <div className="space-y-2">
      {card.summary && (
        <p className="whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">{card.summary}</p>
      )}
      {card.turn && (
        <p className="italic text-neutral-600 dark:text-neutral-400">
          <span aria-hidden>↳ </span>
          {card.turn}
        </p>
      )}
      {!card.summary && !card.turn && <p className="text-neutral-500">The card has no notes yet.</p>}
      {card.characters.length > 0 && (
        <ul className="flex flex-wrap gap-1">
          {card.characters.map((name) => (
            <li key={name} className="rounded-full border border-neutral-200 px-2 py-0.5 text-[11px] dark:border-neutral-700">
              {name}
            </li>
          ))}
        </ul>
      )}
      <p className="text-[11px] text-neutral-500">
        {[card.storyThread, STATUS_LABELS[status]].filter(Boolean).join(" · ")}
      </p>
    </div>
  );
}

function PeekActions({ peek }: { peek: NonNullable<Props["peek"]> }) {
  const button =
    "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800";
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={peek.onClose} className={button}>
        Back to my scene
      </button>
      {peek.onGo && (
        <button type="button" onClick={peek.onGo} className={button}>
          Go to this scene
        </button>
      )}
    </div>
  );
}

/** The current scene's index card, pinned beside the page. */
export function SceneCardPanel(props: Props) {
  const { heading, sceneNumber, card, nextTitle, peek } = props;
  const where = heading
    ? `${sceneNumber ?? ""} ${heading}`.trim()
    : peek
      ? "Not in the script yet"
      : "No scene yet";
  return (
    <aside aria-label="Scene card" className="hidden w-72 shrink-0 overflow-y-auto bg-neutral-100 p-4 sm:flex sm:flex-col dark:bg-black">
      <div className="my-auto space-y-3">
        <div
          className={`rounded-md border bg-white p-3 text-xs shadow-sm dark:bg-neutral-900 ${
            peek ? "border-neutral-400 dark:border-neutral-600" : "border-neutral-200 dark:border-neutral-800"
          }`}
        >
          <p className="truncate text-[10px] uppercase tracking-wide text-neutral-500">
            {where}
          </p>
          {card?.beatTitle && <p className="mt-2 text-[11px] text-neutral-500">{card.beatTitle}</p>}
          {card && <p className="mb-2 mt-0.5 text-sm font-medium">{card.title}</p>}
          <div className={card ? "" : "mt-2"}>
            <CardBody {...props} />
          </div>
          {peek && <PeekActions peek={peek} />}
        </div>
        {nextTitle && <p className="truncate px-1 text-[11px] text-neutral-500">Next: {nextTitle}</p>}
      </div>
    </aside>
  );
}

/** The same card on a phone: one line at the top that opens on tap. */
export function SceneCardStrip(props: Props) {
  const { heading, card, peek } = props;
  return (
    <details
      // A card picked from the strip opens straight away.
      key={peek ? card?.id : "current"}
      open={peek ? true : undefined}
      className="max-h-[35dvh] shrink-0 overflow-y-auto border-b border-neutral-200 px-4 py-2 text-xs sm:hidden dark:border-neutral-800">
      <summary
        // Keep the caret in the script, so the phone keyboard stays up.
        onMouseDown={(e) => e.preventDefault()}
        className="cursor-pointer truncate font-medium"
      >
        {card ? card.title : heading ? "No card for this scene" : "No scene yet"}
      </summary>
      <div className="pb-1 pt-2">
        <CardBody {...props} />
        {peek && <PeekActions peek={peek} />}
      </div>
    </details>
  );
}
