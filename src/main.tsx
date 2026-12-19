import Pending from "./Pending";
import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import {
  BookOpen,
  GraduationCap,
  ShieldAlert,
  CodeXml,
  LayoutGrid,
  CircleHelp,
  Globe,
  X,
  ChevronDown,
  Check,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import "./edition.css";
import Home from "./Home";
import { available, type T } from "./catalog";
const Study = lazy(() => import("./Study"));
const Lab = lazy(() => import("./Lab"));
const english: T = (_, s) => s,
  russian: T = (s) => s;
import { view } from "./metrics";
function App() {
  const [page, go] = useState(location.hash.slice(1)),
    [lang, setLang] = useState(localStorage.cvLang || "ru"),
    [guide, setGuide] = useState(false);
  const t: T = lang === "en" ? english : russian;
  const dialog = useRef<HTMLDialogElement>(null);
  const languages = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const change = () => {
      go(location.hash.slice(1));
      window.scrollTo(0, 0);
    };
    const close = (e: Event) => {
      if (
        !languages.current?.contains(e.target as Node) ||
        (e as KeyboardEvent).key === "Escape"
      )
        languages.current?.removeAttribute("open");
    };
    window.addEventListener("hashchange", change);
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("hashchange", change);
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.cvLang = lang;
  }, [lang]);
  useEffect(() => {
    if (page !== "theory") view(page);
  }, [page]);
  const help = t("Как пользоваться", "How to use");
  function show(g: boolean) {
    setGuide(g);
    dialog.current?.showModal();
  }
  return (
    <MotionConfig reducedMotion="user">
      <header>
        <div className={"bar " + (available(page) ? "wide" : "wrap")}>
          <a className="brand" href="#">
            <img src="./logo.svg" alt="" />
            Crypto<span>Visualizer</span>
          </a>
          <nav>
            <a
              href="#"
              className={
                ["theory", "attacks", "practice"].includes(page) ? "" : "active"
              }
            >
              <LayoutGrid />
              {t("Алгоритмы", "Algorithms")}
            </a>

            <a href="#theory" className={page === "theory" ? "active" : ""}>
              <GraduationCap />
              {t("Теория", "Theory")}
            </a>
            <a href="#attacks" className={page === "attacks" ? "active" : ""}>
              <ShieldAlert />
              {t("Атаки", "Attacks")}
            </a>
            <a href="#practice" className={page === "practice" ? "active" : ""}>
              <CodeXml />
              {t("Практика", "Practice")}
            </a>
            <button onClick={() => show(true)}>
              <BookOpen />
              {t("Справочник", "Glossary")}
            </button>
          </nav>
          <div className="tools">
            <details ref={languages}>
              <summary aria-label={t("Язык", "Language")}>
                <Globe />
                {lang.toUpperCase()}
                <ChevronDown size={14} />
              </summary>
              <section>
                {["ru", "en"].map((l, i) => (
                  <button
                    key={l}
                    onClick={() => {
                      setLang(l);
                      languages.current!.open = false;
                    }}
                  >
                    {i ? "English" : "Русский"}
                    {lang === l && <Check size={15} />}
                  </button>
                ))}
              </section>
            </details>
            <button title={help} aria-label={help} onClick={() => show(false)}>
              <CircleHelp size={21} />
            </button>
          </div>
        </div>
      </header>
      {available(page) ? (
        <Suspense fallback={<progress />}>
          <Lab key={page} id={page} t={t} />
        </Suspense>
      ) : page === "practice" || page === "attacks" ? (
        <Pending practice={page === "practice"} t={t} />
      ) : page === "theory" ? (
        <Suspense fallback={<progress />}>
          <Study t={t} page={page} />
        </Suspense>
      ) : (
        <Home t={t} />
      )}
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <article>
          <button
            className="close"
            aria-label={t("Закрыть", "Close")}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <h2>{guide ? t("Справочник", "Glossary") : help}</h2>
          {(guide
            ? [
                [
                  t("Открытый ключ", "Public key"),
                  t(
                    "В RSA пара (e, n) позволяет любому отправителю зашифровать число для получателя.",
                    "In RSA, anyone can use (e, n) to encrypt a number for the recipient.",
                  ),
                ],
                [
                  t("Закрытый ключ", "Private key"),
                  t(
                    "Пару (d, n) хранит получатель. Она нужна для расшифрования.",
                    "The recipient keeps (d, n) for decryption.",
                  ),
                ],
                [
                  t("Остаток от деления", "Remainder"),
                  t(
                    "17 mod 5 = 2, поскольку 17 = 3 × 5 + 2. Остаток всегда меньше положительного модуля.",
                    "17 mod 5 = 2 because 17 = 3 × 5 + 2. The remainder is smaller than the positive modulus.",
                  ),
                ],
                [
                  t("Общий секрет", "Shared secret"),
                  t(
                    "В протоколе Диффи — Хеллмана обе стороны независимо получают одно число. По сети оно не передаётся.",
                    "In Diffie–Hellman both parties derive the same number independently. It never travels over the network.",
                  ),
                ],
              ]
            : [
                [
                  t("Выберите алгоритм", "Choose an algorithm"),
                  t(
                    "Откройте любую карточку каталога. Меняйте параметры в боковой панели и нажмите «Применить».",
                    "Open any catalog card. Edit parameters in the sidebar and click Apply.",
                  ),
                ],
                [
                  t("Изучайте шаги", "Explore steps"),
                  t(
                    "Пробел запускает и останавливает показ. Стрелки ← и → переключают шаги. Нажмите на обозначение в вычислениях, чтобы узнать его смысл.",
                    "Space plays or pauses. Use ← and → to switch steps. Click a variable in the calculations to see its meaning.",
                  ),
                ],
                [
                  t("Следите за каналом", "Watch the channel"),
                  t(
                    "Зелёные значения открыты, жёлтые остаются у участников. Красным отмечены копии данных у наблюдателя. Все расчёты выполняются в браузере на TypeScript.",
                    "Green values are public, yellow values stay local. Red marks intercepted copies. TypeScript runs the calculations in your browser.",
                  ),
                ],
              ]
          ).map(([k, v]) => (
            <div key={k}>
              <strong>{k}</strong>
              <p>{v}</p>
            </div>
          ))}
        </article>
      </dialog>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
