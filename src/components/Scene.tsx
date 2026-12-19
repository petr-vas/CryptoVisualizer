import Speech from "../Speech";
import { useReveal } from "../engine/player";
import { useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { LockKeyhole, Globe, Radio, X, CheckCircle2 } from "lucide-react";
import { Portrait, Watcher } from "./Characters";
import { useTransmission, Transfer } from "./Transmission";
import type { Values } from "../engine/steps";
import type { Player } from "../engine/player";
import type { T } from "../catalog";

export default function Scene({
  t,
  player,
  count,
}: {
  t: T;
  player: Player;
  count: number;
}) {
  const { index, step, dispatch } = player;
  const { packet } = step;
  const reduce = useReducedMotion();
  const [detail, show] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  function inspect(text: string) {
    dispatch("pause");
    show(text);
    modal.current!.showModal();
  }

  function chips(data: Values, type: string, old?: Values) {
    return Object.entries(data).map(([k, v], i) => {
      const start =
        old?.[k] === v
          ? -1000
          : packet?.direction === "both" && k === "A"
            ? 2950
            : packet?.direction === "both"
              ? 5560
              : packet
                ? 3000 + i * 180
                : index === 0
                  ? 950 + i * 1200
                  : player.resultAt;
      return (
        <ValueChip
          key={step.id + k}
          player={player}
          start={start}
          text={k + " = " + v}
          type={type}
          locked={k === "C" || type === "local"}
          inspect={inspect}
        />
      );
    });
  }
  const encryption = useTransform(
    player.time,
    [1300, 2100, 4500, 5300],
    [0, 1, 1, 0],
  );
  const plain = useTransform(player.time, [2550, 3350], [1, 0]);
  const cipher = useTransform(player.time, [3250, 4100], [0, 1]);
  const copy = packet?.direction === "copy";
  const { time, gaze, blink } = useTransmission(player, Boolean(reduce));
  const [pose, setPose] = useState("");
  const busy = () =>
    Boolean(packet) &&
    time.get() < (packet?.direction === "both" ? 6200 : 3600);
  useEffect(() => {
    setPose("");
    if (reduce) return;
    const available = (["alice", "bob"] as const).filter(
      (role) =>
        Object.keys(step[role].public).length +
        Object.keys(step[role].local).length,
    );
    const targets = ["west", "east", ...available];
    if (Object.keys(step.observer).length) targets.unshift("below", "below");
    let first = true;
    let timer: number;
    function schedule() {
      timer = window.setTimeout(
        () => {
          if (!document.hidden && !busy()) {
            setPose(
              first
                ? targets[0]
                : targets[Math.floor(Math.random() * targets.length)],
            );
            first = false;
          }
          schedule();
        },
        14000 + Math.random() * 10000,
      );
    }
    schedule();
    return () => clearTimeout(timer);
  }, [step.id, reduce, time]);
  useEffect(() => {
    if (!pose) return;
    const timer = setTimeout(() => setPose(""), 1450);
    return () => clearTimeout(timer);
  }, [pose]);
  return (
    <div className="scene" data-step={step.id}>
      <div className="status">
        <span>
          {t("Шаг", "Step")} {index + 1} / {count}
        </span>
        <strong>{step.title}</strong>
        <small>
          <Globe />
          {t("Открыто", "Public")}
          <LockKeyhole />
          {t("Секретно", "Private")}
        </small>
      </div>
      <div className="network" data-pose={pose}>
        {(["alice", "bob"] as const).map((role, i) => (
          <div className={"person " + role} key={role}>
            <Speech key={step.id} role={i ? "B" : "A"} t={t} player={player} />
            <Portrait role={role} />
            {!i && step.transform && (
              <motion.div className="encrypt" style={{ opacity: encryption }}>
                <motion.span style={{ opacity: plain }}>
                  {step.transform.from}
                </motion.span>
                <motion.b style={{ opacity: cipher }}>
                  <LockKeyhole size={15} /> {step.transform.to}
                </motion.b>
              </motion.div>
            )}
            <strong>{i ? t("Боб", "Bob") : t("Алиса", "Alice")}</strong>
            <div className={step.keys && i ? "stash paired" : "stash"}>
              {chips(
                step[role].public,
                "public",
                player.previousStep?.[role].public,
              )}
              {chips(
                step[role].local,
                "local",
                player.previousStep?.[role].local,
              )}
            </div>
          </div>
        ))}
        <div className="watch">
          <Speech key={step.id} role="E" t={t} player={player} />
          <Watcher gaze={gaze} blink={blink} />
          <strong>{t("Большой брат", "Big Brother")}</strong>
          <div className="stash">
            {chips(step.observer, "seen", player.previousStep?.observer)}
          </div>
        </div>
        <div className="channel">
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 600 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path d="M0 64H600" stroke="#414672" strokeWidth="2" />
            <path
              d="M0 64H600"
              stroke="#a488ff"
              strokeDasharray="7 9"
              strokeWidth="2"
            />
            <path
              d="M300 64V0"
              stroke="#fa5471"
              strokeDasharray="4 6"
              opacity={copy ? 1 : 0.45}
              strokeWidth="2"
            />
            {[6, 594].map((x) => (
              <circle key={x} cx={x} cy="64" r="5" fill="#c6a9ff" />
            ))}
          </svg>
          <AnimatePresence>
            {packet ? (
              (packet.direction === "both" ? [false, true] : [false]).map(
                (reply) => (
                  <Transfer
                    key={step.id + String(reply)}
                    packet={packet}
                    time={time}
                    reply={reply}
                    inspect={inspect}
                  />
                ),
              )
            ) : (
              <motion.div
                key={step.success || "idle"}
                className={"idle " + (step.success ? "done" : "")}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {step.success ? <CheckCircle2 /> : <Radio />}
                {step.success || t("Открытый канал", "Public channel")}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <dialog ref={modal}>
        <article>
          <button
            className="close"
            aria-label={t("Закрыть", "Close")}
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
          <code>{detail}</code>
        </article>
      </dialog>
    </div>
  );
}

function ValueChip({
  player,
  start,
  text,
  type,
  locked,
  inspect,
}: {
  player: Player;
  start: number;
  text: string;
  type: string;
  locked: boolean;
  inspect: (s: string) => void;
}) {
  const Icon = locked ? LockKeyhole : Globe;
  const style = useReveal(player.time, start);
  return (
    <motion.button
      className={"chip " + type}
      style={style}
      title={text}
      onClick={() => inspect(text)}
    >
      <Icon />
      <span>{text}</span>
    </motion.button>
  );
}
