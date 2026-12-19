import { sha256 } from "@noble/hashes/sha256";
import { hmac } from "@noble/hashes/hmac";
import { bytesToHex as hex, utf8ToBytes as bytes } from "@noble/hashes/utils";
import { gcm } from "@noble/ciphers/aes";
import { p256 } from "@noble/curves/p256";
import { builder } from "../engine/steps";
import type { Params } from "./numbers";
import type { T } from "../catalog";

export const samples: Record<string, Params> = {
  aes: { message: "Привет", key: "0123456789abcdef", nonce: "demo-nonce01" },
  sha: { message: "abc" },
  hmac: { message: "Hello", key: "secret" },
  ecc: { a: "4", b: "6" },
  caesar: { message: "ПРИВЕТ", shift: "3" },
  vigenere: { message: "ATTACKATDAWN", key: "LEMON" },
};
export function randomExample(id: string) {
  const roll = () => crypto.getRandomValues(new Uint16Array(1))[0];
  const word = (n: number) =>
    Array.from({ length: n }, () =>
      String.fromCharCode(65 + (roll() % 26)),
    ).join("");
  const p = { ...samples[id] };
  if (p.a) return { a: String(2 + roll()), b: String(2 + roll()) } as Params;
  if (p.shift) p.shift = String(1 + (roll() % 25));
  if (p.key) p.key = word(p.key.length);
  if (p.nonce) p.nonce = word(12);
  if (id === "sha") p.message = word(10);
  return p;
}
const quote = JSON.stringify;
function lesson(id: string, p: Params, t: T) {
  const M = p.message,
    K = p.key;
  if (Object.values(p).some((x) => !x.trim() || x.length > 80))
    throw Error(
      t(
        "Заполните поля, максимум 80 символов.",
        "Fill every field, up to 80 characters.",
      ),
    );
  const intro: Record<string, string[]> = {
    aes: ["from cryptography.hazmat.primitives.ciphers.aead import AESGCM"],
    sha: ["from hashlib import sha256"],
    hmac: ["from hashlib import sha256", "import hmac"],
    ecc: ["from cryptography.hazmat.primitives.asymmetric import ec"],
  };
  const defs = {
    M: t("Исходный текст", "Plaintext"),
    K: t("Ключ", "Key"),
    C: t("Шифротекст", "Ciphertext"),
    N: t("Одноразовое значение", "Nonce"),
    H: t("Отпечаток сообщения", "Digest"),
    T: t("Код подлинности", "Authentication tag"),
    G: t("Базовая точка P-256", "P-256 base point"),
    A: t("Точка Алисы", "Alice’s point"),
    B: t("Точка Боба", "Bob’s point"),
    S: t("Общий секрет", "Shared secret"),
    a: t("Число Алисы", "Alice’s scalar"),
    b: t("Число Боба", "Bob’s scalar"),
    L: t("Размер алфавита", "Alphabet size"),
  };
  const { add, section, finish } = builder(
    id,
    defs,
    [
      id === "sha" || id === "hmac" ? "UTF8" : "M",
      "K",
      "a",
      "b",
      "S",
      "M′",
      "key",
      "UTF8",
    ],
    [...(intro[id] || []), "", "def demo():"],
  );
  const done = t("Проверка пройдена", "Verified");
  if (id === "ecc") {
    if (![p.a, p.b].every((v) => /^[1-9]\d{0,8}$/.test(v)))
      throw Error(
        t(
          "Введите числа от 1 до 999999999.",
          "Use numbers from 1 to 999999999.",
        ),
      );
    const a = BigInt(p.a),
      b = BigInt(p.b),
      A = p256.getPublicKey(a, false),
      B = p256.getPublicKey(b, false);
    const SA = hex(p256.getSharedSecret(a, B, true).slice(1)),
      SB = hex(p256.getSharedSecret(b, A, true).slice(1));
    const point = (v: Uint8Array) =>
      "(" + hex(v.slice(1, 33)) + ", " + hex(v.slice(33)) + ")";
    add(
      t("Кривая P-256", "P-256 curve"),
      t(
        "Мы выбрали одну кривую и общую базовую точку G.",
        "We agree on the curve and base point G.",
      ),
      "G",
      "y^2=x^3-3x+b_0",
      "G\\in E(\\mathbb F_p)",
      "P-256",
      { alice: { curve: "P-256" }, bob: { curve: "P-256" } },
      ["curve = ec.SECP256R1()"],
    );
    for (const left of [true, false]) {
      const v = left ? a : b,
        k = left ? "a" : "b",
        name = k.toUpperCase(),
        s = point(left ? A : B);
      add(
        t("Открытая точка " + name, "Public point " + name),
        t(
          "Умножаю базовую точку на своё секретное число. Передам только точку.",
          "I multiply the base point by my secret number and share only the point.",
        ),
        k + " G " + name,
        name + "=" + k + "G",
        name + "=" + v + "G",
        name + " = " + s,
        left ? { alice: { a, A: s } } : { bob: { b, B: s } },
        [
          k + " = ec.derive_private_key(" + v + ", curve)",
          name + " = " + k + ".public_key()",
          "print(" + name + ".public_numbers())",
        ],
      );
    }
    add(
      t("Обмен точками", "Exchange points"),
      t(
        "Вижу обе точки, но личные числа остались на устройствах.",
        "I can see the points. The private numbers stayed on the devices.",
      ),
      "A B",
      "A\\rightleftarrows B",
      "A,B\\in E",
      "A ↔ B",
      {
        alice: { B: point(B) },
        bob: { A: point(A) },
        observe: { A: point(A), B: point(B) },
        packet: { direction: "both", content: "A | B", kind: "key" },
      },
      ["at_bob, at_alice = A, B"],
    );
    for (const left of [true, false])
      add(
        left
          ? t("Секрет Алисы", "Alice’s secret")
          : t("Секрет Боба", "Bob’s secret"),
        t(
          "Беру координату x общей точки. Она остаётся у меня.",
          "I keep the shared point’s x coordinate locally.",
        ),
        left ? "a B S" : "b A S",
        left ? "S=x(aB)" : "S=x(bA)",
        "S=x(" + a + "\\cdot " + b + "G)",
        "S = " + (left ? SA : SB),
        left ? { alice: { S: SA } } : { bob: { S: SB }, success: done },
        left
          ? ["sa = a.exchange(ec.ECDH(), at_alice)"]
          : [
              "sb = b.exchange(ec.ECDH(), at_bob)",
              "assert sa == sb",
              "print(sb.hex())",
            ],
      );
    return finish("demo");
  }
  const raw = bytes(M),
    size = raw.length;
  add(
    t("Подготовка сообщения", "Prepare message"),
    t(
      "Сначала запишу текст. Каждая буква может занимать несколько байтов.",
      "I start with text. A letter can occupy several bytes.",
    ),
    "M",
    "M\\to\\mathrm{UTF8}",
    "8\\cdot " + size + "=" + 8 * size,
    "M = " + M,
    { alice: { M } },
    ["message = " + quote(M), "data = message.encode()"],
  );
  if (id === "sha" || id === "hmac") {
    const mac = id === "hmac",
      name = mac ? "T" : "H",
      digest = hex(mac ? hmac(sha256, bytes(K), raw) : sha256(raw));
    if (mac)
      add(
        t("Общий ключ", "Shared key"),
        t(
          "У нас с Бобом уже есть одинаковый ключ. В канал он не попадёт.",
          "Bob and I already share a key. It stays off the wire.",
        ),
        "K",
        "K_A=K_B",
        "|K|=" + 8 * bytes(K).length,
        "K = " + K,
        { alice: { K }, bob: { K } },
        ["key = " + quote(K) + ".encode()"],
      );
    else
      add(
        t("Дополнение", "Padding"),
        t(
          "Добавлю единичный бит, нули и длину текста. Получатся блоки по 512 бит.",
          "A one bit, zeros and the length complete 512-bit blocks.",
        ),
        "M",
        "l+1+k+64=512r",
        8 * size + "+1+" + ((447 - ((8 * size) % 512) + 512) % 512) + "+64",
        "r = " + Math.ceil((size + 9) / 64),
        { alice: { blocks: String(Math.ceil((size + 9) / 64)) } },
        ["blocks = (len(data) + 72) // 64"],
      );
    add(
      t("Вычисление отпечатка", "Compute digest"),
      mac
        ? t(
            "Считаю HMAC с ключом и сообщением. Внутри два вызова хеш-функции.",
            "I use two keyed hashing stages.",
          )
        : t(
            "После 64 раундов на каждый блок восемь 32-битных слов образуют отпечаток.",
            "After 64 rounds per block, eight words form the digest.",
          ),
      mac ? "T K M" : "H M",
      mac ? "T=H(K_o\\parallel H(K_i\\parallel M))" : "H=\\mathrm{SHA256}(M)",
      "8\\cdot32=256",
      name + " = " + digest,
      { alice: { [name]: digest } },
      [
        mac
          ? "tag = hmac.digest(key, data, 'sha256')"
          : "tag = sha256(data).digest()",
        "print(tag.hex())",
      ],
    );
    add(
      t("Отправка", "Send"),
      t(
        "Вижу сообщение и отпечаток. Текст здесь открыт.",
        "I see the message and digest. The text is readable.",
      ),
      "M " + name,
      "M\\parallel " + name,
      "" + size + "+32=" + (size + 32),
      name + " = " + digest,
      {
        bob: { text: M, [name]: digest },
        observe: { text: M, [name]: digest },
        packet: { direction: "right", kind: "data", content: "M + " + name },
      },
      ["received, reference = data, tag"],
    );
    const check = mac ? hmac(sha256, bytes(K), raw) : sha256(raw);
    const ok = hex(check) === digest;
    add(
      t("Сверка", "Compare"),
      mac
        ? t(
            "С тем же ключом я получил такой же код.",
            "My tag matches using the same key.",
          )
        : t(
            "Отпечатки совпали. Сам хеш не подтверждает личность отправителя.",
            "The hashes match. A hash alone does not authenticate the sender.",
          ),
      name,
      name + "'=" + name,
      "256=256",
      ok ? done : "≠",
      { bob: { [name + "′"]: hex(check) }, success: ok ? done : undefined },
      [
        mac
          ? "actual = hmac.digest(key, received, 'sha256')"
          : "actual = sha256(received).digest()",
        mac
          ? "assert hmac.compare_digest(actual, reference)"
          : "assert actual == reference",
        "print(actual.hex())",
      ],
    );
    return finish("demo");
  }
  const aes = id === "aes",
    vig = id === "vigenere";
  let C: string,
    out: string,
    formula: string,
    sub: string,
    code: string[],
    decode: string[];
  if (aes) {
    const N = p.nonce,
      k = bytes(K),
      n = bytes(N);
    if (k.length !== 16 || n.length !== 12)
      throw Error(
        t(
          "Нужны ключ 16 байт и nonce 12 байт.",
          "Use a 16-byte key and 12-byte nonce.",
        ),
      );
    add(
      t("Ключ и nonce", "Key and nonce"),
      t(
        "Мы заранее согласовали ключ. Для каждой отправки с этим ключом нужен новый nonce.",
        "We share a key. Each encryption under this key needs a fresh nonce.",
      ),
      "K N",
      "|K|=128",
      "|N|=96",
      "N = " + N,
      { alice: { K, N }, bob: { K } },
      [
        "key = " + quote(K) + ".encode()",
        "nonce = " + quote(N) + ".encode()",
        "aes = AESGCM(key)",
      ],
    );
    const encrypted = gcm(k, n).encrypt(raw);
    C = hex(encrypted);
    out = new TextDecoder().decode(gcm(k, n).decrypt(encrypted));
    formula = "C_i=M_i\\oplus E_K(J_i)";
    sub = size + "+16=" + encrypted.length;
    code = ["cipher = aes.encrypt(nonce, data, None)", "print(cipher.hex())"];
    decode = ["plain = aes.decrypt(iv, received, None).decode()"];
  } else {
    const ru = /[а-яё]/i.test(M),
      alpha = ru
        ? "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ"
        : "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      L = alpha.length;
    if (
      !/^[a-zа-яё]+$/i.test(M) ||
      (vig && !/^[a-zа-яё]+$/i.test(K)) ||
      ![...M].every((c) => alpha.includes(c.toUpperCase())) ||
      (vig
        ? ![...K].every((c) => alpha.includes(c.toUpperCase()))
        : !/^\d{1,2}$/.test(p.shift) || +p.shift >= L)
    )
      throw Error(
        t(
          "Нужны только буквы одного алфавита без пробелов. Сдвиг от 0 до ",
          "Letters of one alphabet only, no spaces. Shift 0 to ",
        ) +
          (L - 1),
      );
    const offsets = vig
      ? [...K.toUpperCase()].map((c) => alpha.indexOf(c))
      : [+p.shift];
    const shift = (s: string, d: number) =>
      [...s.toUpperCase()]
        .map(
          (c, i) =>
            alpha[(alpha.indexOf(c) + d * offsets[i % offsets.length] + L) % L],
        )
        .join("");
    C = shift(M, 1);
    out = shift(C, -1);
    const key = vig ? K : p.shift;
    add(
      t("Нумерация букв", "Number letters"),
      t(
        "Начну с нуля. Для каждого символа беру очередной сдвиг по кругу.",
        "I number letters from zero and cycle through the shifts.",
      ),
      "K L",
      "0\\le k_i<L",
      "L=" + L,
      "K = " + offsets,
      { alice: { K: key }, bob: { K: key } },
      ["alphabet = " + quote(alpha), "shifts = [" + offsets.join(", ") + "]"],
    );
    section(
      "    def rotate(text, direction):",
      "        result = ''",
      "        for i, char in enumerate(text.upper()):",
      "            x = alphabet.index(char)",
      "            k = shifts[i % len(shifts)]",
      "            result += alphabet[(x + direction*k) % len(alphabet)]",
      "        return result",
      "",
    );
    formula = "C_i=(M_i+k_i)\\bmod L";
    sub =
      "(" +
      alpha.indexOf(M[0].toUpperCase()) +
      "+" +
      offsets[0] +
      ")\\bmod " +
      L +
      "=" +
      alpha.indexOf(C[0]);
    code = ["cipher = rotate(message, 1)"];
    decode = ["plain = rotate(received, -1)"];
  }
  add(
    t("Шифрование", "Encryption"),
    aes
      ? t(
          "Шифрую текст в AES-GCM и добавляю 16 байтов для проверки подлинности.",
          "AES-GCM appends a 16-byte tag to the ciphertext.",
        )
      : t(
          "Прибавляю сдвиг к номеру буквы. Показана первая буква.",
          "I add the shift to each index. Here is the first letter.",
        ),
    "M K C",
    formula,
    sub,
    "C = " + C,
    { alice: { C }, transform: { from: M, to: C } },
    code,
  );
  const sent: Params = aes ? { C, N: p.nonce } : { C };
  add(
    t("Открытый канал", "Public channel"),
    t(
      "Мне виден шифротекст. Ключ в канал не отправляли.",
      "I see ciphertext. The key was never sent.",
    ),
    "C",
    "C\\to B",
    aes ? "(N,C)" : "C",
    "C = " + C,
    {
      bob: sent,
      observe: sent,
      packet: { direction: "right", kind: "cipher", content: C },
    },
    [aes ? "iv, received = nonce, cipher" : "received = cipher"],
  );
  add(
    t("Чтение сообщения", "Read message"),
    aes
      ? t(
          "Проверяю метку и только потом читаю текст.",
          "I verify the tag before reading the message.",
        )
      : t(
          "Вычитаю те же сдвиги и получаю исходные буквы.",
          "I subtract the same shifts to recover the letters.",
        ),
    "C K M",
    aes ? "M=D_K(N,C)" : "M_i=(C_i-k_i)\\bmod L",
    aes ? "|M|=" + size : "L=" + (/[а-яё]/i.test(M) ? 33 : 26),
    "M′ = " + out,
    { bob: { "M′": out }, success: done },
    [...decode, "print(plain)"],
  );
  return finish("demo");
}
export const more = Object.fromEntries(
  Object.keys(samples).map((id) => [
    id,
    (p: Params, _big: boolean, t: T) => lesson(id, p, t),
  ]),
);
