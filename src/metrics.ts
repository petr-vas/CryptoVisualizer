import { catalog } from "./catalog";

type Tracker = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
let tracker: Tracker | undefined;
const site = "https://petr-vas.github.io/CryptoVisualizer/";
const homeTitle = document.title;
const topics = catalog((ru) => ru);

export function view(page: string, chapter?: number) {
  const item =
    chapter === undefined ? topics.find((x) => x[0] === page) : topics[chapter];
  const section = chapter === undefined ? "Визуализация" : "Теория";
  const label = item
    ? section + " · " + item[1]
    : page === "practice"
      ? "Практика"
      : page === "attacks"
        ? "Атаки"
        : "";
  document.title = label ? label + " — CryptoVisualizer" : homeTitle;
  const id = import.meta.env.VITE_METRIKA_ID;
  if (
    !import.meta.env.PROD ||
    !location.href.startsWith(site) ||
    !/^[1-9]\d+$/.test(id)
  )
    return;
  const w = window as Window & { ym?: Tracker };
  if (!tracker) {
    const queue: Tracker = (...args) => {
      (queue.a ??= []).push(args);
    };
    queue.l = Date.now();
    tracker = w.ym ??= queue;
    tracker(Number(id), "init", {
      defer: true,
      webvisor: false,
      clickmap: false,
      trackLinks: false,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://mc.yandex.ru/metrika/tag.js";
    document.head.append(script);
  }
  // Send only predefined routes, never form values or arbitrary URL fragments.
  const path = item
    ? (chapter === undefined ? "lab/" : "theory/") + item[0]
    : label
      ? page
      : "";
  w.ym?.(Number(id), "hit", site + path, { title: document.title });
}
