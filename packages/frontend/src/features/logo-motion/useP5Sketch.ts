import { useEffect, useState, type RefObject } from "react";
import p5 from "p5";

export type Sketch = (p: p5, now: () => number) => { stillTime: number };

export function useP5Sketch(ref: RefObject<HTMLElement | null>, sketch: Sketch, description: string) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const container = ref.current;
    if (!container) {
      return;
    }
    const pending = { timeout: 0 };
    const observer = new ResizeObserver(([entry]) => {
      window.clearTimeout(pending.timeout);
      pending.timeout = window.setTimeout(() => {
        const width = Math.round(entry.contentRect.width);
        const height = Math.round(entry.contentRect.height);
        setSize((current) => (current.width === width && current.height === height ? current : { width, height }));
      }, 150);
    });
    observer.observe(container);
    return () => {
      observer.disconnect();
      window.clearTimeout(pending.timeout);
    };
  }, [ref]);

  useEffect(() => {
    const container = ref.current;
    if (!container || size.width === 0) {
      return;
    }
    const cleanup = new AbortController();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const still = { time: 0 };

    const instance = new p5((p) => {
      still.time = sketch(p, () => (reduceMotion ? still.time : p.millis())).stillTime;

      const userSetup = p.setup;
      p.setup = async () => {
        p.createCanvas(container.clientWidth, container.clientHeight);
        await userSetup?.();
        p.describe(description);
        if (reduceMotion) {
          p.noLoop();
        }
        if (cleanup.signal.aborted) {
          void p.remove();
        }
      };
    }, container);

    return () => {
      cleanup.abort();
      void instance.remove();
    };
  }, [ref, sketch, description, size]);
}
