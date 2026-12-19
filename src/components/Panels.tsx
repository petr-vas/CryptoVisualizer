import { useReveal } from "../engine/player";
import { useRef, useState, useMemo, useLayoutEffect, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Maximize2,
  Minimize2,
  Check,
  Copy,
  CodeXml,
  SquareFunction,
} from "lucide-react";
import Prism from "prismjs";
import "prismjs/components/prism-python";
import katex from "katex";
import "katex/dist/katex.min.css";
import type { Player } from "../engine/player";
import type { Step } from "../engine/steps";
import type { T } from "../catalog";
type Props = { player: Player; t: T };
function Formula({ tex }: { tex: string }) {
  const html = useMemo(
    () => katex.renderToString(tex, { output: "html", throwOnError: false }),
    [tex],
  );
  return (
    <div
      className="formula"
      tabIndex={0}
      aria-label={tex}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
function Operation({
  s,
  active,

  player,
}: {
  s: Step;
  active: boolean;
  player: Player;
}) {
  const [key, set] = useState("");
  const { time, resultAt } = player;
  const stages = [
    useReveal(time, 250, active),
    useReveal(time, 1350, active),
    useReveal(time, 2700, active),
    useReveal(time, resultAt, active),
    useReveal(time, resultAt + 1350, active),
  ];
  const stage = (i: number) => ({ style: stages[i] });
  return (
    <section className={active ? "current" : ""} data-step={s.id}>
      <h4>
        <span>{s.id.split("-")[1].padStart(2, "0")}</span>
        {s.title}
      </h4>
      <motion.div {...stage(0)}>
        <Formula tex={s.formula} />
      </motion.div>
      <motion.div className="variables" {...stage(1)}>
        {Object.entries(s.variables).map(([v, meaning]) => (
          <button
            key={v}
            title={meaning}
            aria-pressed={v === key}
            onClick={() => set(v === key ? "" : v)}
          >
            {v}
          </button>
        ))}
        {key && <small>{s.variables[key]}</small>}
      </motion.div>
      <motion.div {...stage(2)}>
        <Formula tex={s.substitution} />
      </motion.div>
      <motion.div className="result" {...stage(3)}>
        {s.result}
      </motion.div>
      <motion.p {...stage(4)}>{s.description}</motion.p>
    </section>
  );
}
export function MathPanel({ t, player, steps }: Props & { steps: Step[] }) {
  const list = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  useLayoutEffect(() => {
    const el = list.current!;
    const last = el.lastElementChild as HTMLElement;
    el.scrollTo({
      top: last.offsetTop - 12,
      behavior: reduce ? "instant" : "smooth",
    });
  }, [player.index, steps, reduce]);
  return (
    <section className="panel maths">
      <h3>
        <SquareFunction />
        {t("Вычисления", "Calculations")}
      </h3>
      <div className="scroll" ref={list}>
        {steps.slice(0, player.index + 1).map((s, i) => (
          <Operation
            key={s.id + String(i === player.index)}
            s={s}
            active={i === player.index}
            player={player}
          />
        ))}
      </div>
    </section>
  );
}
export function CodePanel({ t, player, python }: Props & { python: string }) {
  const [large, expand] = useState(false),
    [copied, mark] = useState(false);
  const pre = useRef<HTMLDivElement>(null),
    toggle = useRef<HTMLButtonElement>(null);
  const { step, dispatch } = player;
  const reveal = useReveal(player.time, player.resultAt);
  const lines = useMemo(
    () => Prism.highlight(python, Prism.languages.python, "python").split("\n"),
    [python],
  );
  const reduce = useReducedMotion();
  const first = step.lines[0] - 1;
  useLayoutEffect(() => {
    const el = pre.current!;
    el.scrollTo({
      top: first * 26 - el.clientHeight * 0.38,
      behavior: reduce ? "instant" : "smooth",
    });
  }, [first, large, reduce]);
  useEffect(() => {
    if (!large) return;
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") expand(false);
    }
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [large]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(python);
    } catch {
      const box = document.createElement("textarea");
      document.body.appendChild(box);
      box.value = python;
      box.select();
      const ok = document.execCommand("copy");
      box.remove();
      if (!ok) return;
    }
    mark(true);
    setTimeout(() => mark(false), 1600);
  }
  const full = large
      ? t("Свернуть", "Exit fullscreen")
      : t("На весь экран", "Fullscreen"),
    label = copied
      ? t("Скопировано", "Copied")
      : t("Копировать код", "Copy code");
  return (
    <section
      className={"panel code " + (large ? "large" : "")}
      data-step={step.id}
    >
      <h3>
        <CodeXml />
        Python{" "}
        <button title={label} aria-label={label} onClick={copy}>
          {copied ? <Check /> : <Copy />}
        </button>
        <button
          ref={toggle}
          title={full}
          aria-label={full}
          onClick={() => {
            dispatch("pause");
            expand(!large);
          }}
        >
          {large ? <Minimize2 /> : <Maximize2 />}
        </button>
      </h3>
      <div className="source" ref={pre} tabIndex={0}>
        <div>
          <motion.div
            className="highlight"
            initial={false}
            animate={{ top: 26 * first, height: 26 * step.lines.length }}
            transition={{ duration: reduce ? 0 : 0.8 / player.speed }}
          />
          {lines.map((html, i) => (
            <div
              className={
                html.startsWith("        ")
                  ? "line nested"
                  : html.startsWith("    ")
                    ? "line indented"
                    : "line"
              }
              key={i}
              aria-current={step.lines.includes(i + 1) ? "step" : undefined}
            >
              <span>{i + 1}</span>
              <code dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          ))}
        </div>
      </div>
      <div className="inspect">
        <strong>{t("Значения", "Values")}</strong>
        <motion.code key={step.id} style={reveal}>
          {step.result}
        </motion.code>
      </div>
    </section>
  );
}
