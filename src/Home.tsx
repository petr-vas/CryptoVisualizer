import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  LockKeyhole,
  KeyRound,
  ArrowRightLeft,
  Box,
  Hash,
  Disc3,
  TableProperties,
  ChartSpline,
  ShieldCheck,
} from "lucide-react";
import { catalog, available, type T } from "./catalog";
const icons = [
  KeyRound,
  ArrowRightLeft,
  Box,
  Hash,
  Disc3,
  TableProperties,
  ChartSpline,
  ShieldCheck,
];
function Emblem({ i }: { i: number }) {
  const Icon = icons[i];
  return (
    <svg className="emblem" viewBox="0 0 165 114" aria-hidden>
      <defs>
        <linearGradient id={"light" + i} x1="0" x2=".8" y2="1">
          <stop stopColor="white" />
          <stop offset=".48" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".75" />
        </linearGradient>
      </defs>
      <g fill="currentColor" stroke="currentColor" strokeWidth=".7">
        {[12, 6, 0].map((y, k) => (
          <path
            key={y}
            opacity={0.18 + k * 0.22}
            fillOpacity=".08"
            transform={"translate(0 " + y + ")"}
            d="M25 79 80 59 135 79 80 99Z"
          />
        ))}
        {[24, 38, 53, 102, 119, 135].map((x, k) => (
          <path
            key={x}
            opacity=".45"
            strokeDasharray="2 4"
            d={"M" + x + " " + [58, 22, 44, 12, 40, 30][k] + "V80"}
          />
        ))}
        {[
          [17, 63],
          [38, 27],
          [127, 55],
          [108, 13],
          [145, 73],
          [55, 14],
          [26, 43],
          [118, 22],
          [133, 39],
          [39, 71],
          [115, 85],
        ].map(([x, y], j) => (
          <rect
            key={x}
            x={x}
            y={y}
            width={(j % 3) + 1}
            height={(j % 3) + 1}
            opacity={j % 2 ? 0.6 : 1}
          />
        ))}
      </g>
      <g
        transform={
          "translate(44 10) skewY(-6) translate(0 6) " +
          (i === 0 ? "rotate(9 36 36)" : "")
        }
      >
        {[5, 3, 1, 0].map((x) => (
          <Icon
            key={x}
            x={x}
            y={x * 0.58}
            size={72}
            strokeWidth={i === 2 ? 1.5 : 2.35}
            stroke={x ? "currentColor" : "url(#light" + i + ")"}
            opacity={x ? 0.38 : 1}
            fill={x ? "none" : "currentColor"}
            fillOpacity=".14"
            className={x ? "" : "lit"}
          />
        ))}
      </g>
    </svg>
  );
}
export default function Home({ t }: { t: T }) {
  const [filter, set] = useState(0);
  const groups = [
    t("Все категории", "All categories"),
    ...new Set(catalog(t).map((x) => x[2])),
  ];
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = hero.current!;
    function track(e: PointerEvent) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const r = el.getBoundingClientRect(),
        w = Math.max(r.width, r.height * 3),
        h = w / 3,
        mobile = r.width <= 660;
      const x = w * 0.739 + (r.width - w) * (mobile ? 0.73 : 0.5),
        y = h * 0.44 + (r.height - h) * (mobile ? 0.45 : 0.43);
      const dx = e.clientX - r.left - x,
        dy = e.clientY - r.top - y,
        d = Math.max(150, Math.hypot(dx, dy));
      for (const [k, v] of Object.entries({
        x,
        y,
        r: w * 0.011,
        dx: (dx / d) * w * 0.009,
        dy: (dy / d) * w * 0.009,
      }))
        el.style.setProperty("--" + k, v + "px");
    }
    window.addEventListener("pointermove", track);
    return () => window.removeEventListener("pointermove", track);
  }, []);
  return (
    <main>
      <section className="hero" ref={hero}>
        <i className="irisBase" />
        <i className="pupil" />
        <div className="wrap">
          <div className="eyebrow">
            <i />
            {t("Интерактивная лаборатория", "Interactive lab")}
          </div>
          <h1>
            {t("Криптография", "Cryptography")}
            <br />
            <span>{t("в действии", "in action")}</span>
          </h1>
          <p>
            {t(
              "Изучайте алгоритмы шифрования шаг за шагом. Визуализация, математика и код Python на одном экране.",
              "Explore cryptography step by step. Visuals, calculations and Python code on one screen.",
            )}
          </p>
        </div>
      </section>
      <section className="wrap library">
        <div className="catalogHead">
          <h2>{t("Каталог алгоритмов", "Algorithm catalog")}</h2>
          <select
            className="categories"
            aria-label={t("Категория", "Category")}
            value={filter}
            onChange={(e) => set(+e.target.value)}
          >
            {groups.map((s, i) => (
              <option key={s} value={i}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="cards">
          {catalog(t).map(([id, name, type, desc, color, diff], i) => {
            const percent = Number(localStorage["percent-" + id] || 0);
            if (filter && type !== groups[filter]) return null;
            const body = (
              <>
                <div className="art">
                  <Emblem i={i} />
                  <span className="difficulty">
                    <b data-level={diff}>
                      <i />
                      <i />
                      <i />
                    </b>
                    {
                      [
                        t("Лёгкий", "Easy"),
                        t("Средний", "Medium"),
                        t("Сложный", "Hard"),
                      ][diff - 1]
                    }
                  </span>
                </div>
                <h3>{name}</h3>
                <div className="category">{type}</div>
                <p>{desc}</p>
                <div className="completion">
                  <progress value={percent} max="100" />
                  {percent}%
                </div>
                <div className="action">
                  {t("Визуализировать", "Visualize")}
                  <ArrowRight size={17} />
                </div>
              </>
            );
            const props = {
              className: "card",
              style: { "--c": color } as CSSProperties,
              initial: { opacity: 0, y: 8 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.3, delay: 0.035 * i },
            };
            return (
              <motion.a {...props} href={"#" + id} key={id}>
                {body}
              </motion.a>
            );
          })}
        </div>
      </section>
    </main>
  );
}
