import { Play, Pause, SkipBack, SkipForward, RotateCcw } from "lucide-react";
import type { Player } from "../engine/player";
import type { Step } from "../engine/steps";
import type { T } from "../catalog";

export default function Playback({
  player,
  steps,
  t,
}: {
  player: Player;
  steps: Step[];
  t: T;
}) {
  const { index, playing, dispatch, speed, setSpeed } = player;
  const last = steps.length - 1;
  const labels = [
    t("Начать заново", "Restart"),
    t("Назад", "Previous"),
    playing ? t("Пауза", "Pause") : t("Воспроизвести", "Play"),
    t("Далее", "Next"),
  ];
  return (
    <div className="playback">
      <div className="controls">
        {[RotateCcw, SkipBack, playing ? Pause : Play, SkipForward].map(
          (Icon, i) => (
            <button
              type="button"
              key={i}
              title={labels[i]}
              aria-label={labels[i]}
              className={i === 2 ? "play" : ""}
              disabled={(i === 1 && !index) || (i === 3 && index === last)}
              onClick={() =>
                dispatch((["reset", "prev", "play", "next"] as const)[i])
              }
            >
              <Icon fill={i ? "currentColor" : "none"} />
            </button>
          ),
        )}
      </div>
      <input
        aria-label={t("Прогресс", "Progress")}
        type="range"
        min="0"
        max={last}
        value={index}
        onChange={(e) => dispatch(+e.target.value)}
        style={{
          background: `linear-gradient(to right,#9765ff ${(100 * index) / last}%,#343951 0)`,
        }}
      />
      <select
        aria-label={t("Шаг", "Step")}
        value={index}
        onChange={(e) => dispatch(+e.target.value)}
      >
        {steps.map((s, i) => (
          <option key={s.id} value={i}>
            {i === index ? `${i + 1} / ${last + 1}` : `${i + 1}. ${s.title}`}
          </option>
        ))}
      </select>
      <select
        aria-label={t("Скорость", "Speed")}
        value={speed}
        onChange={(e) => setSpeed(+e.target.value)}
      >
        {[0.25, 0.5, 1, 1.5, 2].map((n) => (
          <option key={n} value={n}>
            {n}×
          </option>
        ))}
      </select>
    </div>
  );
}
