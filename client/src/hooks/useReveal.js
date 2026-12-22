import { useEffect } from "react";

/**
 * Anything with `className="reveal"` fades and rises into place the first time
 * it comes into view. `data-stagger` offsets cards that share a grid and
 * `data-delay="0.1"` offsets one element.
 *
 * Layout calls this once. It watches for elements added later, so content that
 * arrives from the server is picked up without every page asking.
 */
export function useReveal() {
  useEffect(() => {
    const show = (element) => element.setAttribute("data-shown", "");

    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target;
          seen.unobserve(element);

          const siblings = element.hasAttribute("data-stagger")
            ? [...element.parentElement.children]
            : [];
          const delay = siblings.length
            ? (siblings.indexOf(element) % 4) * 0.08
            : Number(element.dataset.delay || 0);

          setTimeout(() => show(element), delay * 1000);
        }
      },
      { threshold: 0.01, rootMargin: "60px 0px" },
    );

    const watch = (root) => {
      if (root.nodeType !== 1) return;
      if (root.matches(".reveal:not([data-shown])")) seen.observe(root);
      root.querySelectorAll(".reveal:not([data-shown])").forEach((el) => seen.observe(el));
    };

    watch(document.body);

    const added = new MutationObserver((changes) => {
      for (const change of changes) change.addedNodes.forEach(watch);
    });
    added.observe(document.body, { childList: true, subtree: true });

    return () => {
      seen.disconnect();
      added.disconnect();
    };
  }, []);
}
