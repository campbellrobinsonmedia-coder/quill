import { describe, expect, it } from "vitest";
import { sceneAt } from "@/lib/scene-at";
import type { ScreenplayElement, ScreenplayElementType } from "@/lib/draft-content";

const el = (id: string, type: ScreenplayElementType, omitted = false): ScreenplayElement => ({
  id,
  type,
  text: id,
  omitted,
});

const script = [
  el("intro", "action"),
  el("one", "scene_heading"),
  el("a1", "action"),
  el("two", "scene_heading", true),
  el("three", "scene_heading"),
  el("a3", "action"),
];

describe("sceneAt", () => {
  it("finds the scene a line sits in, and the next one", () => {
    const at = sceneAt(script, "a1");
    expect(at.heading?.id).toBe("one");
    expect(at.next?.id).toBe("three");
  });

  it("treats a heading as part of its own scene", () => {
    expect(sceneAt(script, "three").heading?.id).toBe("three");
  });

  it("has no scene before the first heading", () => {
    const at = sceneAt(script, "intro");
    expect(at.heading).toBeNull();
    expect(at.next?.id).toBe("one");
  });

  it("falls back to the last scene when the line is unknown", () => {
    expect(sceneAt(script, null).heading?.id).toBe("three");
    expect(sceneAt(script, "gone").next).toBeNull();
  });

  it("copes with an empty script", () => {
    expect(sceneAt([], "x")).toEqual({ heading: null, next: null });
  });
});
