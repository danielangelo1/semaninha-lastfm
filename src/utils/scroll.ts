/** Brings a freshly generated result into view, without animating for users who opted out of motion */
export const scrollToResult = (element: Element | null): void => {
  if (!element) return;

  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  // Optional call: jsdom (tests) doesn't implement scrollIntoView
  element.scrollIntoView?.({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
};
