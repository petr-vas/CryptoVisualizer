import { Equation } from "./TheoryFigures";
import Reading from "./Reading";
import { view } from "./metrics";
import { useEffect, useState } from "react";
import { catalog, type T } from "./catalog";
import { hmac } from "@noble/hashes/hmac";
import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex as hex, utf8ToBytes as bytes } from "@noble/hashes/utils";
import jsep from "jsep";
import eye from "./assets/observer.png";
import katex from "katex";
import "katex/dist/katex.min.css";

function materials(t: T) {
  return [
    [
      "1978 · Rivest, Shamir, Adleman",
      "C=M^e\\bmod n",
      t(
        "Получатель публикует ключ для шифрования и хранит закрытый для чтения. В реальных системах применяют схемы дополнения, например OAEP.",
        "The recipient publishes an encryption key and keeps the decryption key private. Real systems use padding schemes such as OAEP.",
      ),
      t(
        "Вычислите модуль для p = 7 и q = 11.",
        "Calculate the modulus for p = 7 and q = 11.",
      ),
      "p * q",
      { p: 7, q: 11 },
    ],
    [
      "1976 · Diffie, Hellman",
      "K=g^{ab}\\bmod p",
      t(
        "Участники получают одно число независимо. Подлинность собеседника нужно проверить отдельно.",
        "Both parties derive one number independently. Identity requires separate authentication.",
      ),
      t(
        "Найдите A для g = 3, a = 4, p = 17.",
        "Find A for g = 3, a = 4, p = 17.",
      ),
      "pow(g, a, p)",
      { g: 3, a: 4, p: 17 },
    ],
    [
      "2001 · NIST FIPS 197",
      "C_i=M_i\\oplus E_K(J_i)",
      t(
        "Блочный шифр AES обрабатывает 128 бит за раз. В режиме GCM к зашифрованному тексту добавляется метка подлинности. Для каждого сообщения нужен новый nonce.",
        "AES processes 128-bit blocks. GCM adds an authentication tag and needs a fresh nonce per message.",
      ),
      t(
        "Сколько байтов займут m = 20 байтов данных и метка tag = 16 без nonce?",
        "Total bytes for m = 20 plus tag = 16, excluding nonce?",
      ),
      "m + tag",
      { m: 20, tag: 16 },
    ],
    [
      "2002 · FIPS 180-2",
      "H=h_0\\parallel\\ldots\\parallel h_7",
      t(
        "SHA-256 из семейства SHA-2 обрабатывает блоки по 512 бит. Результат состоит из восьми слов по 32 бита. Сравнение имеет смысл с доверенным эталоном.",
        "SHA-256 processes 512-bit blocks and outputs eight 32-bit words. Compare against a trusted reference.",
      ),
      t(
        "Сколько бит в words = 8 словах по bits = 32 бита?",
        "How many bits in words = 8 words of bits = 32 bits?",
      ),
      "words * bits",
      { words: 8, bits: 32 },
    ],
    [
      t("Древний Рим · Юлий Цезарь", "Ancient Rome · Julius Caesar"),
      "C_i=(M_i+k)\\bmod L",
      t(
        "Один сдвиг применяется ко всем буквам. После последней буквы счёт продолжается с первой. Нумерация начинается с нуля.",
        "One shift applies to all letters. Counting wraps to the first letter. Indices start at zero.",
      ),
      t(
        "Найдите индекс для x = 25, k = 3 и L = 26.",
        "Find the index for x = 25, k = 3, L = 26.",
      ),
      "(x + k) % L",
      { x: 25, k: 3, L: 26 },
    ],
    [
      "1553 · Giovan Battista Bellaso",
      "C_i=(M_i+k_{i\\bmod r})\\bmod L",
      t(
        "Шифр назван в честь Виженера. Буквы ключевого слова задают повторяющийся ряд сдвигов длины r.",
        "Named after Vigenère, this cipher cycles through r shifts derived from a keyword.",
      ),
      t(
        "Какой индекс ключа соответствует позиции i = 13 при длине r = 5? Считайте от нуля.",
        "Which key index corresponds to i = 13 with r = 5? Start at zero.",
      ),
      "i % r",
      { i: 13, r: 5 },
    ],
    [
      "1985 · Miller, Koblitz",
      "S=x(aB)=x(bA)",
      t(
        "В ECDH открытые ключи — точки кривой. Обе стороны получают координату общей точки. Для получения ключей из неё используют функцию выработки ключей.",
        "ECDH public keys are curve points. The common coordinate goes through a key derivation function.",
      ),
      t(
        "На учебной кривой y² = x³ + 2x + 2 найдите остаток правой части при x = 5 и p = 17.",
        "For y² = x³ + 2x + 2 evaluate the right side modulo p = 17 at x = 5.",
      ),
      "(x*x*x + 2*x + 2) % p",
      { x: 5, p: 17 },
    ],
    [
      "1997 · RFC 2104",
      "T=H(K_o\\parallel H(K_i\\parallel M))",
      t(
        "Два слоя хеширования используют ключ с разными дополнениями. Получатель проверяет код подлинности. Текст остаётся читаемым.",
        "Two hashing stages use different key pads. The recipient checks authenticity. The message remains readable.",
      ),
      t(
        "Сколько шестнадцатеричных знаков в метке bits = 256 бит, если на знак приходится width = 4 бита?",
        "How many hex characters for bits = 256 with width = 4 bits per character?",
      ),
      "bits / width",
      { bits: 256, width: 4 },
    ],
  ] as const;
}
function calc(n: jsep.Expression, v: Record<string, number>): number {
  const arg = (key: string) => calc(n[key] as jsep.Expression, v);
  if (n.type === "Literal" && typeof n.value === "number") return n.value;
  if (n.type === "Identifier" && Object.hasOwn(v, String(n.name)))
    return v[String(n.name)];
  if (
    n.type === "CallExpression" &&
    (n.callee as jsep.Expression).name === "pow"
  ) {
    const [a, b, m] = (n.arguments as jsep.Expression[]).map((x) => calc(x, v));
    return a ** b % m;
  }
  if (n.type === "BinaryExpression") {
    const a = arg("left"),
      b = arg("right");
    switch (n.operator) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        return a / b;
      case "%":
        return a % b;
      case "**":
        return a ** b;
    }
  }
  throw Error();
}
function Practice({ t, i }: { t: T; i: number }) {
  const [answer, set] = useState(""),
    [expr, write] = useState(""),
    [feedback, say] = useState("");
  const [, , , question, solution, values] = materials(t)[i];
  function check() {
    const evaluate = (s: string, v: Record<string, number>) => calc(jsep(s), v);
    try {
      if (!answer.trim() || Number(answer) !== evaluate(solution, values))
        return say(t("Перепроверьте число.", "Check the number."));
      for (const delta of [0, 1, 2]) {
        const data = Object.fromEntries(
          Object.entries(values).map(([k, v]) => [k, v + delta]),
        );
        if (evaluate(expr, data) !== evaluate(solution, data))
          return say(
            t(
              "Число верно. Проверьте выражение на других параметрах.",
              "Correct number. Check your expression with other inputs.",
            ),
          );
      }
      localStorage["solved-" + i] = "1";
      say(t("Верно! Пройдены три проверки.", "Correct! Three checks passed."));
    } catch {
      say(
        t(
          "Введите только арифметическое выражение с переменными.",
          "Enter just an arithmetic expression with variables.",
        ),
      );
    }
  }
  return (
    <>
      <h3>{question}</h3>
      <label>
        {t("Ответ", "Answer")}
        <input value={answer} onChange={(e) => set(e.target.value)} />
      </label>
      <label>
        {t("Напишите выражение на Python", "Write a Python expression")} ·{" "}
        {Object.keys(values).join(", ")}
        <textarea
          maxLength={120}
          placeholder={t("Используйте переменные", "Use the variables")}
          value={expr}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <p>
        {t(
          "Проверяется арифметическое подмножество Python",
          "Supported arithmetic subset of Python",
        )}{" "}
        (+ − * / % ** pow(a,b,m))
      </p>
      <button className="apply" onClick={check}>
        {t("Проверить", "Check")}
      </button>
      <strong role="status">{feedback}</strong>
      <details>
        <summary>{t("Показать решение", "Show solution")}</summary>
        <pre>{solution}</pre>
      </details>
    </>
  );
}
function Channel({ t }: { t: T }) {
  const original = t("Встреча в 15", "Meet at 15");
  const [received, change] = useState(original),
    [checked, verify] = useState(false);
  const tag = (s: string) =>
    hex(hmac(sha256, bytes("classroom-example"), bytes(s)));
  return (
    <>
      <h3>
        {t(
          "Подмена сообщения · HMAC-SHA-256",
          "Message tampering · HMAC-SHA-256",
        )}
      </h3>
      <p>
        {t(
          "Алиса отправила текст и метку. Без проверки Боб не узнает, изменился ли текст по пути.",
          "Alice sent text and a tag. Without verification Bob cannot tell whether the text changed in transit.",
        )}
      </p>
      <b>
        {t("Алиса", "Alice")} · {original}
      </b>
      <pre>{tag(original)}</pre>
      <img src={eye} width="120" alt="" />
      <label>
        {t(
          "Большой брат видит текст. Измените его в канале.",
          "Big Brother sees the text. Edit it in transit.",
        )}
        <input
          value={received}
          onChange={(e) => {
            change(e.target.value);
            verify(false);
          }}
        />
      </label>
      <button className="apply" onClick={() => verify(true)}>
        {t("Проверить метку у Боба", "Verify at Bob’s end")}
      </button>
      {checked && (
        <div
          role="status"
          style={{
            color:
              tag(original) === tag(received) ? "var(--green)" : "var(--red)",
          }}
        >
          <pre>{tag(received)}</pre>
          {tag(original) === tag(received)
            ? t(
                "Боб принял сообщение. Метки совпадают.",
                "Bob accepted the message. Tags match.",
              )
            : t(
                "Боб отклонил сообщение. Метка не совпадает.",
                "Bob rejected the message. Tag mismatch.",
              )}
        </div>
      )}
      <button
        onClick={() => {
          change(original);
          verify(false);
        }}
      >
        {t("Восстановить оригинал", "Restore original")}
      </button>
    </>
  );
}
export default function Study({ page, t }: { page: string; t: T }) {
  const [i, select] = useState(0),
    [history, formula, detail] = materials(t)[i],
    items = catalog(t),
    attack = page === "attacks";
  useEffect(() => {
    view("theory", i);
  }, [i]);
  return (
    <main className="wrap study theory">
      <h2>
        {attack
          ? t("Атаки", "Attacks")
          : page === "practice"
            ? t("Практика", "Practice")
            : t("Теория", "Theory")}
      </h2>
      {!attack && (
        <div className="topics">
          {items.map(([id, n], j) => (
            <button key={id} aria-pressed={i === j} onClick={() => select(j)}>
              {n}
              {page === "practice" && localStorage["solved-" + j] ? " ✓" : ""}
            </button>
          ))}
        </div>
      )}
      <article>
        {attack ? (
          <Channel t={t} />
        ) : page === "practice" ? (
          <Practice t={t} i={i} key={i} />
        ) : (
          <>
            <div className="chapterHead">
              <div>
                <small>{history}</small>
                <h3>{items[i][1]}</h3>
                <p>{items[i][3]}</p>
              </div>
              <div className="identity">
                <small>{t("Основная формула", "Key formula")}</small>
                <Equation tex={formula} />
              </div>
            </div>
            <Reading t={t} i={i} />
          </>
        )}
        <a href={"#" + (attack ? "hmac" : items[i][0])}>
          {t("Перейти к визуализации", "View visualization")} →
        </a>
      </article>
    </main>
  );
}
