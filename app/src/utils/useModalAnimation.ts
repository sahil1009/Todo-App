import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

/**
 * Animates a modal backdrop and dialog panel cleanly on mount.
 */
export function useModalAnimation<T extends HTMLElement = HTMLDivElement>(
  triggerKey: unknown = true,
) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<T>(null);

  useGSAP(
    () => {
      if (!triggerKey) return;
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.18, ease: "power2.out" },
        );
      }
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, y: 16, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.24,
            ease: "back.out(1.4)",
            clearProps: "transform",
          },
        );
      }
    },
    { dependencies: [triggerKey] },
  );

  return { backdropRef, panelRef };
}
