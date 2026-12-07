import { type RefObject, useEffect } from "react";

const PHONE_QUERY = "(max-width: 47.99rem)";

// While a phone's keyboard is up, pins `ref`'s element over just the part of
// the screen above it. iOS doesn't shrink the page for the keyboard: it slides
// the whole page up to show the caret, so the page and the element's own
// scroller would both move, and fixed controls would slide off screen. Pinned
// to what's visible, with a transform so fixed controls inside follow it,
// only the element's content scrolls. A pinch zoom also shrinks what's
// visible, so the element is left alone while zoomed.
export function useKeyboardFit(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const viewport = window.visualViewport;
    const element = ref.current;
    if (!viewport || !element) return;
    const phone = window.matchMedia(PHONE_QUERY);
    const { style } = element;
    let wasKeyboard = false;

    function fit() {
      if (!viewport) return;
      const keyboard =
        phone.matches &&
        Math.abs(viewport.scale - 1) < 0.01 &&
        Math.round(viewport.height) < document.documentElement.clientHeight;
      // iOS leaves the page scrolled by as far as it slid up for the keyboard,
      // which would show an empty strip under the page once it's back.
      if (wasKeyboard && !keyboard) window.scrollTo(0, 0);
      wasKeyboard = keyboard;
      style.position = keyboard ? "fixed" : "";
      style.inset = keyboard ? "0 0 auto" : "";
      style.height = keyboard ? `${viewport.height}px` : "";
      style.transform = keyboard ? `translateY(${viewport.offsetTop}px)` : "";
    }

    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    phone.addEventListener("change", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
      phone.removeEventListener("change", fit);
      for (const property of ["position", "inset", "height", "transform"] as const) {
        style[property] = "";
      }
    };
  }, [ref]);
}
