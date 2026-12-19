import { builder } from "../engine/steps";
import {
  checkPrime,
  integer,
  power,
  gcd,
  inverse,
  type Params,
} from "./numbers";
import type { T } from "../catalog";

export function rsa(params: Params, big: boolean, t: T) {
  const p = integer(params, "p", t),
    q = integer(params, "q", t),
    e = integer(params, "e", t);
  checkPrime(p, "p", big, t);
  checkPrime(q, "q", big, t);
  if (p === q)
    throw Error(t("Выберите разные p и q.", "Choose distinct p and q."));
  const n = p * q,
    phi = (p - 1n) * (q - 1n);
  if (big && n.toString(2).length !== 256)
    throw Error(
      t(
        "Произведение p и q должно занимать 256 бит. Увеличьте числа.",
        "Use larger primes for a 256-bit product.",
      ),
    );
  if (e <= 1n || e >= phi || gcd(e, phi) !== 1n)
    throw Error(
      t(
        "Нужно 1 < e < φ(n) и НОД(e, φ(n)) = 1.",
        "Use 1 < e < φ(n) and gcd(e, φ(n)) = 1.",
      ),
    );
  const d = inverse(e, phi),
    msg = params.message;
  if (!msg?.length || msg.length > 80)
    throw Error(
      t(
        "Введите сообщение длиной от 1 до 80 символов.",
        "Enter 1 to 80 characters.",
      ),
    );
  const text = !/^\d+$/.test(msg);
  const m = text
    ? Array.from(new TextEncoder().encode(msg), (b) => BigInt(b))
    : [BigInt(msg)];
  if (m.some((x) => x >= n))
    throw Error(
      t(
        "Число или каждый байт текста должны быть меньше n = ",
        "The number or each text byte must be less than n = ",
      ) + n,
    );
  const c = m.map((x) => power(x, e, n)),
    plain = c.map((x) => power(x, d, n));
  const show = (a: bigint[]) =>
    text ? "[" + a.join(", ") + "]" : String(a[0]);
  const M = show(m),
    C = show(c),
    out = show(plain);
  const decrypted = text
    ? new TextDecoder("utf-8", { ignoreBOM: true }).decode(
        Uint8Array.from(plain, Number),
      )
    : out;
  const { add, section, finish } = builder(
    "rsa",
    {
      p: t("Первое секретное простое число.", "First secret prime."),
      q: t("Второе секретное простое число.", "Second secret prime."),
      n: t("Общий модуль обоих ключей.", "Modulus of both keys."),
      φ: t(
        "Сколько чисел от 1 до n взаимно просты с n.",
        "Count of integers from 1 to n coprime to n.",
      ),
      e: t(
        "Открытая экспонента для шифрования.",
        "Public encryption exponent.",
      ),
      d: t(
        "Закрытая экспонента для расшифрования.",
        "Private decryption exponent.",
      ),
      M: t(
        "Исходное число или байты UTF-8.",
        "Original number or UTF-8 bytes.",
      ),
      C: t("Зашифрованные данные.", "Ciphertext."),
      "M′": t("Результат расшифрования.", "Decrypted value."),
    },
    ["p", "q", "φ", "d", "M", "M′", "UTF-8"],
    [
      "# RSA · " +
        t("Учебный пример без дополнения", "Learning demo without padding"),
      "from math import gcd",
      "",
      "",
      "def generate_keys():",
    ],
  );
  add(
    t("Выбор простых чисел", "Choose prime numbers"),
    t(
      "Боб выбирает два разных простых числа и хранит их в секрете.",
      "Bob chooses two distinct primes and keeps them secret.",
    ),
    "p q",
    "p,q\\in\\mathbb P,\\quad p\\ne q",
    `${p}\\ne ${q}`,
    `p = ${p},  q = ${q}`,
    { bob: { p, q } },
    [`p = ${p}`, `q = ${q}`],
  );
  add(
    t("Вычисление модуля", "Calculate the modulus"),
    t(
      "Боб перемножает простые числа. Остатки при делении на n будут лежать от 0 до n − 1.",
      "Bob multiplies the primes. Remainders modulo n range from 0 to n − 1.",
    ),
    "p q n",
    "n=p\\times q",
    `n=${p}\\times ${q}`,
    `n = ${n}`,
    { bob: { n } },
    ["n = p * q"],
  );
  add(
    t("Функция Эйлера", "Euler’s totient"),
    t(
      "Для двух разных простых множителей эта формула даёт модуль для расчёта закрытой экспоненты.",
      "For two distinct primes this gives the modulus used to derive the private exponent.",
    ),
    "φ p q",
    "\\varphi(n)=(p-1)(q-1)",
    `(${p}-1)(${q}-1)=${p - 1n}\\cdot ${q - 1n}`,
    `φ(n) = ${phi}`,
    { bob: { φ: phi } },
    ["phi = (p - 1) * (q - 1)"],
  );
  add(
    t("Открытая экспонента", "Public exponent"),
    t(
      "Взаимная простота гарантирует, что у e есть обратное число по модулю φ(n).",
      "Coprimality ensures e has an inverse modulo φ(n).",
    ),
    "e φ",
    "1<e<\\varphi(n)",
    `\\gcd(${e},${phi})=1`,
    `e = ${e}`,
    { bob: { e } },
    [`e = ${e}`, "assert 1 < e < phi and gcd(e, phi) == 1"],
  );
  add(
    t("Закрытая экспонента", "Private exponent"),
    t(
      "Боб находит d. При делении произведения e и d на φ(n) должен остаться остаток 1.",
      "Bob finds d such that e times d leaves remainder 1 modulo φ(n).",
    ),
    "d e φ",
    "d=e^{-1}\\bmod\\varphi(n)",
    `${e}\\cdot ${d}=${(e * d) / phi}\\cdot ${phi}+1`,
    `d = ${d}`,
    { bob: { d } },
    ["d = pow(e, -1, phi)"],
  );
  add(
    t("Пара ключей", "Build a key pair"),
    t(
      "Первую пару Боб публикует, вторую оставляет у себя.",
      "Bob publishes the first pair and keeps the second private.",
    ),
    "e n d",
    "K_{pub}=(e,n),\\quad K_{priv}=(d,n)",
    `K_{pub}=(${e},${n})`,
    `Kpriv = (${d}, ${n})`,
    { keys: true },
    ["public = (e, n)", "private = (d, n)", "return public, private"],
  );
  section("", "def rsa_demo():", "    public, private = generate_keys()");
  add(
    t("Передача открытого ключа", "Send the public key"),
    t(
      "Алиса и наблюдатель получают один и тот же открытый ключ.",
      "Alice and the observer get the same public key.",
    ),
    "e n",
    "K_{pub}=(e,n)",
    `(${e},${n})`,
    `e = ${e}, n = ${n}`,
    {
      alice: { e, n },
      observe: { e, n },
      packet: { direction: "left", kind: "key", content: `(${e}, ${n})` },
    },
    ["alice_key = public", "seen_key = public"],
  );
  section(
    "    # " + t("Алиса шифрует сообщение", "Alice encrypts the message"),
  );
  add(
    t("Кодирование сообщения", "Encode the message"),
    text
      ? t(
          "Алиса кодирует текст в UTF-8. Далее каждый байт шифруется отдельно. Формулы показаны для первого байта.",
          "Alice encodes UTF-8 bytes and encrypts each separately. Formulas use the first byte.",
        )
      : t(
          "Алиса записывает сообщение целым числом меньше модуля.",
          "Alice encodes the message as an integer below the modulus.",
        ),
    "M n",
    "0\\le M<n",
    `0\\le ${m[0]}<${n}`,
    "M = " + M,
    { alice: { M, ...(text ? { "UTF-8": msg } : {}) } },
    [
      `message = ${JSON.stringify(msg)}`,
      text ? 'M = list(message.encode("utf-8"))' : "M = int(message)",
    ],
  );
  add(
    t("Шифрование", "Encrypt the message"),
    t(
      "Алиса возводит значение в степень e и берёт остаток от деления на n.",
      "Alice raises the value to e and takes the remainder modulo n.",
    ),
    "M e n C",
    "C=M^e\\bmod n",
    `${m[0]}^{${e}}\\bmod ${n}=${c[0]}`,
    "C = " + C,
    { alice: { C }, transform: { from: "M = " + M, to: "C = " + C } },
    [
      "e_a, n_a = alice_key",
      ...(text
        ? ["C = []", "for x in M:", "    C.append(pow(x, e_a, n_a))"]
        : ["C = pow(M, e_a, n_a)"]),
    ],
  );
  section("    # " + t("Открытый канал", "Public channel"));
  add(
    t("Передача шифротекста", "Send the ciphertext"),
    t(
      "По каналу к Бобу идёт только шифротекст.",
      "Only the ciphertext travels to Bob.",
    ),
    "C",
    "C\\longrightarrow\\mathrm{Bob}",
    `C${text ? "_0" : ""}=${c[0]}`,
    "C = " + C,
    {
      bob: { C },
      packet: { direction: "right", kind: "cipher", content: "C = " + C },
    },
    ["received = C"],
  );
  add(
    t("Перехват шифротекста", "Observe the ciphertext"),
    t(
      "Большой брат копирует данные из канала. Закрытая экспонента остаётся у Боба.",
      "Big Brother copies the traffic. Bob keeps the private exponent.",
    ),
    "C e n",
    "(e,n),\\quad C",
    `e=${e},\\quad n=${n}`,
    "C = " + C,
    {
      observe: { C },
      packet: { direction: "copy", kind: "cipher", content: "C = " + C },
    },
    ["seen_cipher = received"],
  );
  section(
    "    # " + t("Боб расшифровывает сообщение", "Bob decrypts the message"),
  );
  add(
    t("Расшифрование", "Decrypt locally"),
    t(
      "Боб применяет закрытый ключ локально. Результат не попадает в канал.",
      "Bob uses his private key locally. The result stays off the network.",
    ),
    "C d n M′",
    "M'=C^d\\bmod n",
    `${c[0]}^{${d}}\\bmod ${n}=${plain[0]}`,
    "M′ = " + out,
    { bob: { "M′": out } },
    [
      "d_b, n_b = private",
      ...(text
        ? [
            "decoded = []",
            "for x in received:",
            "    decoded.append(pow(x, d_b, n_b))",
          ]
        : ["decoded = pow(received, d_b, n_b)"]),
    ],
  );
  add(
    t("Сообщение восстановлено", "Message recovered"),
    t(
      "В модели мы сравниваем исходное и восстановленное сообщения. Они совпадают.",
      "The simulation compares the original and recovered messages. They match.",
    ),
    "M M′",
    "M'=M",
    `${plain[0]}=${m[0]}`,
    t("Сообщение", "Message") + " = " + decrypted,
    {
      success: t("Сообщение восстановлено", "Message recovered"),
      bob: text ? { "UTF-8": decrypted } : {},
    },
    [
      "assert decoded == M",
      text ? 'print(bytes(decoded).decode("utf-8"))' : "print(decoded)",
    ],
  );
  return finish("rsa_demo");
}
