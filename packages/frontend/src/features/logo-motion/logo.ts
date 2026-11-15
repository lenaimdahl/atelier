import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import p5 from "p5";
import iconSvg from "src/assets/40c3-creator/Logos/Logo.svg?raw";
import textSvg from "src/assets/40c3-creator/Logos/LogoText.svg?raw";

type Size = { width: number; height: number };

export type Sketch = (p: p5, container: HTMLElement, now: () => number) => { loopDuration: number; stillTime: number };

const GIF_FRAME_RATE = 25;

export function parseLogo(svg: string) {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  if (!viewBox) {
    throw new Error("Logo SVG has no viewBox");
  }
  const [, , width, height] = viewBox.split(" ").map(Number);
  const paths = Array.from(svg.matchAll(/\sd="([^"]+)"/g), (match) => match[1]);
  return { width, height, paths };
}

export const LOGO_ICON = parseLogo(iconSvg);
export const LOGO_TEXT = parseLogo(textSvg);

export function fitLogo(logo: Size, box: Size) {
  const scale = Math.min(box.width / logo.width, box.height / logo.height) * 0.8;
  return {
    scale,
    x: (box.width - logo.width * scale) / 2,
    y: (box.height - logo.height * scale) / 2,
  };
}

export function useP5Sketch(ref: RefObject<HTMLElement | null>, sketch: Sketch, description: string) {
  const saveGifRef = useRef<((filename: string) => Promise<void>) | null>(null);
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
    const state = { isRecording: false, loopDuration: 0, stillTime: 0 };

    const instance = new p5((p) => {
      const now = () => {
        if (state.isRecording) {
          return (p.frameCount * 1000) / GIF_FRAME_RATE;
        }
        if (reduceMotion) {
          return state.stillTime;
        }
        return p.millis();
      };

      const timing = sketch(p, container, now);
      state.loopDuration = timing.loopDuration;
      state.stillTime = timing.stillTime;

      const userSetup = p.setup;
      p.setup = async () => {
        await userSetup?.();
        p.describe(description);
        if (reduceMotion) {
          p.noLoop();
        }
        if (cleanup.signal.aborted) {
          void p.remove();
        }
      };

      const userDraw = p.draw;
      p.draw = () => {
        userDraw?.();
        if (state.isRecording) {
          const context = p.drawingContext as CanvasRenderingContext2D;
          context.save();
          context.setTransform(1, 0, 0, 1, 0, 0);
          context.globalCompositeOperation = "destination-over";
          context.fillStyle = getComputedStyle(container).getPropertyValue("--frame-bg");
          context.fillRect(0, 0, context.canvas.width, context.canvas.height);
          context.restore();
        }
      };
    }, container);

    saveGifRef.current = async (filename: string) => {
      state.isRecording = true;
      instance.frameRate(GIF_FRAME_RATE);
      await (instance.saveGif(filename, state.loopDuration / 1000, { silent: true }) as unknown as Promise<void>);
      instance.frameRate(60);
      state.isRecording = false;
      if (reduceMotion) {
        instance.noLoop();
      }
    };

    return () => {
      saveGifRef.current = null;
      cleanup.abort();
      void instance.remove();
    };
  }, [ref, sketch, description, size]);

  return useCallback(async (filename: string) => {
    await saveGifRef.current?.(filename);
  }, []);
}
