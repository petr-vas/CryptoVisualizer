import Finish from "./Finish";
import { useEffect } from "react";
import { more, samples, randomExample } from "./algorithms/more";

import { useState, useMemo, type FormEvent } from "react";
import {
  ChevronLeft,
  Settings2,
  Dices,
  RotateCcw,
  ShieldAlert,
  KeyRound,
  ArrowRightLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { catalog, type Id, type T } from "./catalog";
import { rsa } from "./algorithms/rsa";
import { dh } from "./algorithms/dh";
import { defaults, generate, type Params } from "./algorithms/numbers";
import { usePlayer } from "./engine/player";
import Scene from "./components/Scene";
import Playback from "./components/Playback";
import { MathPanel, CodePanel } from "./components/Panels";
import "./lab.css";
const algorithms: Record<string, typeof rsa> = { rsa, dh, ...more };
const preset = (id: Id) => samples[id] || defaults(id);
type Config = { big: boolean; params: Params };
function load(id: Id, t: T): Config {
  try {
    const config = JSON.parse(localStorage["cv-" + id]);
    algorithms[id](config.params, config.big, t);
    return config;
  } catch {
    return { big: false, params: preset(id) };
  }
}
export default function Lab({ id, t }: { id: Id; t: T }) {
  const [config, save] = useState(() => load(id, t)),
    [draft, edit] = useState(config),
    [error, fail] = useState(""),
    [menu, toggle] = useState(false);
  const { steps, python } = useMemo(
    () => algorithms[id](config.params, config.big, t),
    [id, config, t],
  );
  const player = usePlayer(steps);
  const isRSA = id === "rsa",
    title = catalog(t).find((x) => x[0] === id)![1];
  const extra = !!samples[id];
  useEffect(() => {
    const mark = () => {
      if (player.time.get() < player.resultAt + 850) return;
      const key = "progress-" + id;
      const seen = new Set<number>(JSON.parse(localStorage[key] || "[]"));
      if (!seen.has(player.index)) {
        seen.add(player.index);
        localStorage[key] = JSON.stringify([...seen]);
        localStorage["percent-" + id] = Math.round(
          (100 * seen.size) / steps.length,
        );
      }
    };
    mark();
    return player.time.on("change", mark);
  }, [player.index, player.time]);
  function apply(next: Config, close = false) {
    try {
      algorithms[id](next.params, next.big, t);
    } catch (e) {
      fail((e as Error).message);
      return;
    }
    localStorage["cv-" + id] = JSON.stringify(next);
    save(next);
    edit(next);
    fail("");
    player.dispatch("reset");
    if (close) toggle(false);
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    apply(draft, true);
  }
  function random(big: boolean) {
    const params = extra ? randomExample(id) : generate(id, big);
    if (isRSA) params.message = draft.params.message;
    const next = { big, params };
    edit(next);
    apply(next);
  }
  return (
    <main className="lab wide">
      {player.finished && <Finish t={t} title={title} />}
      <button
        className="mobileMenu"
        onClick={() => {
          toggle(!menu);
          player.dispatch("pause");
        }}
      >
        {menu ? <X /> : <Menu />}
        {title} · {t("Параметры", "Parameters")}
      </button>
      <aside className={menu ? "open" : ""}>
        <a className="back" href="#">
          <ChevronLeft size={17} />
          {t("Каталог алгоритмов", "Algorithm catalog")}
        </a>
        <select
          className="switch"
          aria-label={t("Алгоритм", "Algorithm")}
          value={id}
          onChange={(e) => (location.hash = e.target.value)}
        >
          {catalog(t).map(([k, n]) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select>

        <form
          onSubmit={submit}
          onChange={() => {
            player.dispatch("pause");
            fail("");
          }}
        >
          <h3>
            <Settings2 />
            {t("Параметры", "Parameters")}
          </h3>
          {!extra && (
            <div className="mode">
              <button
                type="button"
                aria-pressed={!draft.big}
                onClick={() => apply({ big: false, params: preset(id) })}
              >
                {t("Учебный", "Learning")}
              </button>
              <button
                type="button"
                aria-pressed={draft.big}
                onClick={() => random(true)}
              >
                {isRSA ? "RSA-256" : t("128 бит", "128 bits")}
              </button>
            </div>
          )}
          {isRSA && draft.big && (
            <small className="unsafe">
              {t("RSA-256 · Небезопасный деморежим", "RSA-256 · Insecure demo")}
            </small>
          )}
          <div className="fields">
            {Object.entries(draft.params).map(([key, val]) => (
              <label
                key={key}
                className={
                  extra || key === "message" || draft.big ? "full" : ""
                }
              >
                {key === "message"
                  ? t("Сообщение", "Message")
                  : key === "key"
                    ? t("Ключ", "Key")
                    : key === "shift"
                      ? t("Сдвиг", "Shift")
                      : key}
                <input
                  autoComplete="off"
                  name={key}
                  inputMode={extra || key === "message" ? "text" : "numeric"}
                  value={val}
                  onChange={(e) =>
                    edit({
                      ...draft,
                      params: { ...draft.params, [key]: e.target.value },
                    })
                  }
                />
              </label>
            ))}
          </div>
          {isRSA && (
            <small>
              {t("Целое число или текст UTF-8", "Integer or UTF-8 text")}
            </small>
          )}
          {error && <p role="alert">{error}</p>}
          <button className="apply">{t("Применить", "Apply")}</button>
          <div className="settings">
            <button type="button" onClick={() => random(draft.big)}>
              <Dices />
              {t("Случайные", "Random")}
            </button>
            <button
              type="button"
              onClick={() => apply({ big: false, params: preset(id) })}
            >
              <RotateCcw />
              {t("Сброс", "Reset")}
            </button>
          </div>
        </form>
        <div className="warning">
          <ShieldAlert size={18} />
          {extra
            ? id === "aes"
              ? t(
                  "Учебный AES-GCM. Не повторяйте nonce с одним ключом.",
                  "Demo AES-GCM. Never reuse a nonce under a key.",
                )
              : t(
                  "Учебный пример. Используйте только вымышленные данные.",
                  "Demo only. Use fictional data.",
                )
            : isRSA
              ? t(
                  "Малые числа легко разложить на множители. RSA-256 небезопасен. Оба режима только для обучения.",
                  "Small numbers are easy to factor. RSA-256 is insecure. Both modes are for learning only.",
                )
              : t(
                  "Без аутентификации возможна атака посредника. Оба режима только для обучения.",
                  "Unauthenticated exchange is vulnerable to a man-in-the-middle attack. Both modes are for learning only.",
                )}
        </div>
      </aside>
      <div className="work" key={JSON.stringify(config)}>
        {config.big && (
          <div className="mobileWarning">
            {isRSA
              ? t("RSA-256 · Небезопасный деморежим", "RSA-256 · Insecure demo")
              : t(
                  "128 бит · Только для обучения",
                  "128 bits · For learning only",
                )}
          </div>
        )}
        <div className="top panel">
          <Scene t={t} player={player} count={steps.length} />
          <Playback t={t} player={player} steps={steps} />
        </div>
        <MathPanel t={t} player={player} steps={steps} />
        <CodePanel t={t} player={player} python={python} />
      </div>
    </main>
  );
}
