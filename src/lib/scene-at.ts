import type { ScreenplayElement } from "@/lib/draft-content";

export type SceneAt = {
  /** The heading of the scene the line sits in; null before the first one. */
  heading: ScreenplayElement | null;
  /** The next scene that isn't omitted. */
  next: ScreenplayElement | null;
};

// Which scene a line of the script belongs to, for showing that scene's card
// while it's being written. An unknown line falls back to the last scene,
// which is where writing usually picks up.
export function sceneAt(elements: ScreenplayElement[], elementId: string | null): SceneAt {
  if (elements.length === 0) return { heading: null, next: null };
  const found = elements.findIndex((el) => el.id === elementId);
  const index = found >= 0 ? found : elements.length - 1;

  let heading: ScreenplayElement | null = null;
  for (let i = index; i >= 0; i--) {
    if (elements[i].type === "scene_heading") {
      heading = elements[i];
      break;
    }
  }
  const next =
    elements.slice(index + 1).find((el) => el.type === "scene_heading" && !el.omitted) ?? null;
  return { heading, next };
}
