import { useMemo } from "react";
import {
  motionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useReducer, useState, useRef } from "react";
import type { Step } from "./steps";
export type Action =
  number | "reset" | "play" | "next" | "prev" | "tick" | "pause";
export const initial = { index: 0, playing: false };
export function transition(
  state: typeof initial,
  action: Action,
  last: number,
) {
  const { index, playing } = state;
  switch (action) {
    case "reset":
      return initial;
    case "play":
      return { index: index === last ? 0 : index, playing: !playing };
    case "pause":
      return { index, playing: false };
    case "tick":
      return playing
        ? { index: Math.min(index + 1, last), playing: index + 1 < last }
        : state;
    default:
      return {
        index: Math.max(
          0,
          Math.min(
            last,
            typeof action === "number"
              ? action
              : index + (action === "next" ? 1 : -1),
          ),
        ),
        playing: false,
      };
  }
}
export function usePlayer(steps: Step[]) {
  const [state, send] = useReducer(
    (s: typeof initial, a: Action) => transition(s, a, steps.length - 1),
    initial,
  );
  const [speed, changeSpeed] = useState(Number(localStorage.cvSpeed) || 1);

  const step = steps[state.index];
  const reduce = useReducedMotion();
  const time = useMemo(() => motionValue(0), [step.id, steps]);
  const [completed, setCompleted] = useState<typeof time | null>(null);
  const previous = useRef({ time, playing: false, frozen: false });
  function dispatch(action: Action) {
    send(action);
  }
  useEffect(() => {
    const prev = previous.current;
    const frozen =
      prev.time === time && !state.playing && (prev.playing || prev.frozen);
    previous.current = { time, playing: state.playing, frozen };
    if (frozen) return;
    let last = performance.now(),
      frame: number;
    function tick(now: number) {
      time.set(
        Math.min(
          step.duration,
          time.get() + Math.max(0, now - last) * speed * 1.6,
        ),
      );
      last = now;
      if (time.get() < step.duration) frame = requestAnimationFrame(tick);
      else if (state.index === steps.length - 1) setCompleted(time);
      else if (state.playing) send("tick");
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [time, state.playing, speed, step.duration]);
  const visual = useMemo(
    () => (reduce ? motionValue(step.duration) : time),
    [time, reduce, step.duration],
  );
  const resultAt = step.duration - 4300;
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        document.querySelector("dialog[open]") ||
        (e.target as HTMLElement)?.closest(
          "input,textarea,select,summary,[contenteditable=true]",
        )
      )
        return;
      if (e.code === "Space" && (e.target as HTMLElement)?.closest("button,a"))
        return;
      const action = (
        { Space: "play", ArrowLeft: "prev", ArrowRight: "next" } as const
      )[e.code as "Space"];
      if (action) {
        e.preventDefault();
        dispatch(action);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [state.index, steps.length]);
  return {
    ...state,
    time: visual,
    finished: completed === time,
    resultAt,
    previousStep: steps[state.index - 1],
    step,
    dispatch,
    speed,
    setSpeed: (n: number) => {
      changeSpeed(n);
      localStorage.cvSpeed = String(n);
    },
  };
}
export type Player = ReturnType<typeof usePlayer>;

export function useReveal(
  time: MotionValue<number>,
  start: number,
  active = true,
) {
  const opacity = useTransform(time, (ms) => {
    if (!active) return 1;
    const t = Math.max(0, Math.min(1, (ms - start) / (850 / 1.5)));
    return t * t * (3 - 2 * t);
  });
  const y = useTransform(opacity, (p) => 10 * (1 - p));
  const visibility = useTransform(opacity, (p) =>
    p > 0 ? ("visible" as const) : ("hidden" as const),
  );
  return { opacity, y, visibility };
}
