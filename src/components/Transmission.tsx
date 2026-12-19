import { motion, useTransform, type MotionValue } from "framer-motion";
import { KeyRound, LockKeyhole, Mail } from "lucide-react";
import type { Packet } from "../engine/steps";
import type { Player } from "../engine/player";

const focus = 590,
  flight = 2350,
  turn = 260;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
function ease(x: number) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}
function position(time: number, reverse: boolean, reply: boolean) {
  const start = focus + (reply ? flight + turn : 0);
  const fraction = (time - start) / flight;
  const x = (reverse ? -1 : 1) * (2 * ease(fraction) - 1);
  return { x, fraction };
}

export function useTransmission({ step, time }: Player, reduce: boolean) {
  const direction = step.packet?.direction;
  const arrival = focus + flight + (direction === "both" ? turn + flight : 0);
  const gaze = useTransform(time, (ms) => {
    if (!direction || reduce) return "translate(0px, 0px)";
    const reply = direction === "both" && ms > focus + flight + turn / 2;
    const { x, fraction } = position(ms, direction === "left" || reply, reply);
    const attention = ease(ms / focus) * (1 - ease((ms - arrival - 200) / 400));
    const dx = direction === "copy" ? 0 : x * 202;
    const dy =
      direction === "copy" ? 91 - 76 * ease(fraction) : 90 - 24 * x * x;
    return "translate(" + dx * attention + "px," + dy * attention + "px)";
  });
  const blink = useTransform(time, (ms) => {
    if (!direction || reduce) return 1;
    const t = ms - arrival - 160;
    return 1 - ease(t / 100) + ease((t - 110) / 155);
  });
  return { time, gaze, blink };
}

export function Transfer({
  packet,
  time,
  reply,
  inspect,
}: {
  packet: Packet;
  time: MotionValue<number>;
  reply: boolean;
  inspect: (s: string) => void;
}) {
  const copy = packet.direction === "copy";
  const reverse = packet.direction === "left" || reply;
  const Icon =
    packet.kind === "key"
      ? KeyRound
      : packet.kind === "cipher"
        ? LockKeyhole
        : Mail;
  const content = packet.content.split(" | ")[reply ? 1 : 0];
  const phase = useTransform(
    time,
    (ms) => position(ms, reverse, reply).fraction,
  );
  const left = useTransform(
    time,
    (ms) => (copy ? 50 : 50 + 29 * position(ms, reverse, reply).x) + "%",
  );
  const top = useTransform(
    phase,
    (t) => (copy ? 64 - 58 * ease(t) : reply ? 98 : 64) + "%",
  );
  const opacity = useTransform(phase, (t) => ease((t + 0.12) / 0.15));
  const streak = useTransform(phase, (t) => Math.sin(Math.PI * clamp(t)));
  return (
    <motion.div
      className={
        "packet " + (copy ? "seen up" : reverse ? "public reverse" : "public")
      }
      style={{ left, top, opacity, translateX: "-50%", translateY: "-50%" }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
    >
      <motion.i
        className="streak"
        aria-hidden
        style={{ opacity: streak, scaleX: streak }}
      />
      <button onClick={() => inspect(content)}>
        <Icon />
        <span>{content}</span>
      </button>
    </motion.div>
  );
}
