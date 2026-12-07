import { act, cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { useKeyboardFit } from "./use-keyboard-fit";

const screenHeight = document.documentElement.clientHeight || 800;

function fakeViewport({ phone = true } = {}) {
  const viewport = Object.assign(new EventTarget(), {
    height: screenHeight,
    offsetTop: 0,
    scale: 1,
  });
  vi.stubGlobal("visualViewport", viewport);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(screenHeight);
  vi.stubGlobal("matchMedia", () =>
    Object.assign(new EventTarget(), { matches: phone, media: "" }),
  );
  return {
    move(next: Partial<typeof viewport>) {
      Object.assign(viewport, next);
      act(() => void viewport.dispatchEvent(new Event("resize")));
    },
  };
}

function Page() {
  const ref = useRef<HTMLElement>(null);
  useKeyboardFit(ref);
  return <main ref={ref} data-testid="page" />;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("on a phone, the page fits above the keyboard and lets go when it closes", () => {
  const viewport = fakeViewport();
  const { getByTestId } = render(<Page />);
  const { style } = getByTestId("page");
  expect(style.position).toBe("");

  viewport.move({ height: 400, offsetTop: 120 });
  expect(style.position).toBe("fixed");
  expect(style.height).toBe("400px");
  expect(style.transform).toBe("translateY(120px)");

  viewport.move({ height: screenHeight, offsetTop: 0 });
  expect(style.position).toBe("");
  expect(style.height).toBe("");
  expect(style.transform).toBe("");
});

test("the page scrolls back to the top once the keyboard closes", () => {
  const viewport = fakeViewport();
  const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  render(<Page />);

  viewport.move({ height: 400, offsetTop: 120 });
  expect(scrollTo).not.toHaveBeenCalled();

  viewport.move({ height: screenHeight, offsetTop: 0 });
  expect(scrollTo).toHaveBeenCalledWith(0, 0);
});

test("a pinch zoom leaves the page alone", () => {
  const viewport = fakeViewport();
  const { getByTestId } = render(<Page />);
  viewport.move({ height: 400, offsetTop: 120, scale: 2 });
  expect(getByTestId("page").style.position).toBe("");
});

test("wide screens leave the page alone", () => {
  const viewport = fakeViewport({ phone: false });
  const { getByTestId } = render(<Page />);
  viewport.move({ height: 400, offsetTop: 120 });
  expect(getByTestId("page").style.position).toBe("");
});
