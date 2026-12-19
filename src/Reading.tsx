import { useEffect, useState } from "react";
import { Diagram, Focus, Legend, Example } from "./TheoryFigures";
import { List, ArrowUpRight } from "lucide-react";
import { catalog } from "./catalog";
import { chapters } from "./chapters";
import type { T } from "./catalog";
const references = [
  ["RFC 8017 · RSA", "https://www.rfc-editor.org/rfc/rfc8017"],
  ["RFC 2631 · Diffie–Hellman", "https://www.rfc-editor.org/rfc/rfc2631"],
  ["FIPS 197 · AES", "https://csrc.nist.gov/pubs/fips/197/final"],
  ["FIPS 180-4 · SHA", "https://csrc.nist.gov/pubs/fips/180-4/upd1/final"],
  [
    "Encyclopaedia Britannica · Substitution cipher",
    "https://www.britannica.com/topic/substitution-cipher",
  ],
  [
    "EBSCO · Vigenère cipher",
    "https://www.ebsco.com/research-starters/history/vigenere-cipher",
  ],
  ["RFC 6090 · ECC", "https://www.rfc-editor.org/rfc/rfc6090"],
  ["RFC 4231 · HMAC", "https://www.rfc-editor.org/rfc/rfc4231"],
];
export default function Reading({ i, t }: { i: number; t: T }) {
  const content = chapters[i];
  const blocks = content.filter(
    (s) => !/[.?!]$/.test(s) && !s.startsWith("=") && !s.startsWith("?"),
  );
  const [current, mark] = useState(0);
  useEffect(() => {
    const update = () => {
      let section = 0;
      document.querySelectorAll(".reading h4").forEach((el, n) => {
        if (el.getBoundingClientRect().top <= 100) section = n;
      });
      mark(section);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [i]);
  let example = 0;
  return (
    <section className="reading" lang="ru" key={i}>
      <div className="contents">
        <strong>
          <List size={18} />
          Содержание
        </strong>
        {blocks.map((s, n) => (
          <button
            key={n}
            aria-current={current === n ? "location" : undefined}
            onClick={() =>
              document
                .getElementById("part" + n)
                ?.scrollIntoView({ block: "start" })
            }
          >
            <em>{String(n + 1).padStart(2, "0")}</em>
            {s}
          </button>
        ))}
        <a className="toLab" href={"#" + catalog(t)[i][0]}>
          {t("Визуализация", "Visualize")}
          <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="pages">
        {t("", "Detailed worked examples are in Russian.")}
        <Diagram i={i} />
        <Focus i={i} />
        {content.map((s, n) => {
          if (s.startsWith("="))
            return <Example key={n} code={i + "." + example++} s={s} />;
          if (s.startsWith("?")) {
            const [q, a] = s.slice(1).split("|");
            return (
              <details key={n}>
                <summary>Самопроверка · {q}</summary>
                <p>{a}</p>
              </details>
            );
          }
          const number = blocks.indexOf(s);
          if (number !== -1)
            return (
              <div key={n}>
                {number === 1 && <Legend i={i} />}
                <h4 id={"part" + number}>
                  <em>{String(number + 1).padStart(2, "0")}</em>
                  {s}
                </h4>
              </div>
            );
          const terms =
            /(\bSubBytes|\bShiftRows|\bMixColumns|\bAddRoundKey|Функция Эйлера|Расширенный алгоритм Евклида|Общий секрет|Внутренняя маска|Операция XOR|нейтральный элемент|многоалфавитной заменой|теорема Эйлера|личные показатели|доверенным образцом|цифровой подписи|Секретные ключи|код подлинности|размер отпечатка|циклический сдвиг)/gi;
          return (
            <p key={n}>
              {s
                .split(terms)
                .map((part, k) =>
                  k % 2 ? <strong key={k}>{part}</strong> : part,
                )}
            </p>
          );
        })}
        <a href={references[i][1]} target="_blank" rel="noreferrer">
          {references[i][0]} ↗
        </a>
      </div>
    </section>
  );
}
