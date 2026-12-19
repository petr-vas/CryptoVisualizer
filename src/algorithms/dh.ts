import type { T } from "../catalog";
import { builder } from "../engine/steps";
import { power, integer, checkPrime, type Params } from "./numbers";
export function dh(params: Params, big: boolean, t: T) {
  const [p, g, a, b] = ["p", "g", "a", "b"].map((key) =>
    integer(params, key, t),
  );
  checkPrime(p, "p", big, t);
  if (p < 5n) throw Error("p ≥ 5");
  for (const [k, v] of Object.entries({ g, a, b }))
    if (v < 2n || v >= p - 1n) throw Error(`2 ≤ ${k} ≤ ${p - 2n}`);
  const A = power(g, a, p),
    B = power(g, b, p),
    ka = power(B, a, p),
    kb = power(A, b, p);
  if (ka === 1n)
    throw Error(
      t(
        "Секрет равен 1. Измените основание или секретные числа.",
        "Secret is 1. Change the base or secret exponents.",
      ),
    );
  const { add, section, finish } = builder(
    "dh",
    {
      p: t("Открытый простой модуль.", "Public prime modulus."),
      g: t("Общее основание степеней.", "Shared base for exponentiation."),
      a: t("Секретная степень Алисы.", "Alice’s private exponent."),
      b: t("Секретная степень Боба.", "Bob’s private exponent."),
      A: t("Открытое значение Алисы.", "Alice’s public value."),
      B: t("Открытое значение Боба.", "Bob’s public value."),
      K: t(
        "Общий секрет, вычисленный независимо.",
        "Independently computed shared secret.",
      ),
    },
    ["a", "b", "K"],
    ["# Diffie–Hellman", "", "def diffie_hellman():"],
  );
  add(
    t("Открытые параметры", "Public parameters"),
    t(
      "Алиса и Боб договариваются о простом модуле и основании. Оба числа видны наблюдателю.",
      "Alice and Bob agree on a prime modulus and a base. The observer sees both.",
    ),
    "p g",
    "p\\in\\mathbb P,\\quad 1<g<p-1",
    `1<${g}<${p - 1n}`,
    `p = ${p},  g = ${g}`,
    {
      alice: { p, g },
      bob: { p, g },
      observe: { p, g },
      packet: {
        direction: "right",
        kind: "data",
        content: `p = ${p}, g = ${g}`,
      },
    },
    [`p = ${p}`, `g = ${g}`],
  );
  section("    # " + t("Секретные показатели", "Private exponents"));
  add(
    t("Секрет Алисы", "Alice’s secret"),
    t(
      "Алиса выбирает показатель степени и никому его не сообщает.",
      "Alice chooses a private exponent and keeps it to herself.",
    ),
    "a p",
    "1<a<p-1",
    `1<${a}<${p - 1n}`,
    "a = " + a,
    { alice: { a } },
    [`a = ${a}`],
  );
  add(
    t("Секрет Боба", "Bob’s secret"),
    t(
      "Боб независимо выбирает свой показатель степени.",
      "Bob independently chooses his own exponent.",
    ),
    "b p",
    "1<b<p-1",
    `1<${b}<${p - 1n}`,
    "b = " + b,
    { bob: { b } },
    [`b = ${b}`],
  );
  section("    # " + t("Обмен открытыми значениями", "Exchange public values"));
  add(
    t("Открытое значение Алисы", "Alice’s public value"),
    t(
      "Алиса вычисляет остаток от деления степени на p. Результат можно передать Бобу.",
      "Alice reduces the power modulo p. She can share this result with Bob.",
    ),
    "A g a p",
    "A=g^a\\bmod p",
    `${g}^{${a}}\\bmod ${p}`,
    "A = " + A,
    { alice: { A } },
    ["A = pow(g, a, p)"],
  );
  add(
    t("Открытое значение Боба", "Bob’s public value"),
    t(
      "Боб повторяет вычисление со своим показателем степени.",
      "Bob repeats the calculation with his exponent.",
    ),
    "B g b p",
    "B=g^b\\bmod p",
    `${g}^{${b}}\\bmod ${p}`,
    "B = " + B,
    { bob: { B } },
    ["B = pow(g, b, p)"],
  );
  add(
    t("Обмен значениями", "Exchange values"),
    t(
      "Алиса отправляет A, а Боб отправляет B. Секретные показатели остаются на устройствах.",
      "Alice sends A and Bob sends B. Private exponents stay on the devices.",
    ),
    "A B",
    "A\\rightleftarrows B",
    `${A}\\rightleftarrows ${B}`,
    `A = ${A}, B = ${B}`,
    {
      alice: { B },
      bob: { A },
      packet: {
        direction: "both",
        kind: "data",
        content: `A = ${A} | B = ${B}`,
      },
    },
    ["at_bob, at_alice = A, B"],
  );
  add(
    t("Перехват значений", "Intercept values"),
    t(
      "Большой брат видит только четыре открытых числа.",
      "Big Brother sees just the four public numbers.",
    ),
    "p g A B",
    "(p,g,A,B)",
    `(${p},${g},${A},${B})`,
    `A = ${A}, B = ${B}`,
    {
      observe: { A, B },
      packet: {
        direction: "copy",
        kind: "data",
        content: `A = ${A}, B = ${B}`,
      },
    },
    ["observed = (p, g, A, B)"],
  );
  section(
    "    # " +
      t("Общий секрет на каждом устройстве", "Derive the secret locally"),
  );
  add(
    t("Вычисление у Алисы", "Alice derives the secret"),
    t(
      "Алиса использует значение Боба и собственный секретный показатель.",
      "Alice combines Bob’s value with her own secret exponent.",
    ),
    "K B a p",
    "K_A=B^a\\bmod p",
    `${B}^{${a}}\\bmod ${p}`,
    "K = " + ka,
    { alice: { K: ka } },
    ["K_A = pow(at_alice, a, p)"],
  );
  add(
    t("Вычисление у Боба", "Bob derives the secret"),
    t(
      "Боб возводит значение Алисы в свою секретную степень.",
      "Bob raises Alice’s value to his own private exponent.",
    ),
    "K A b p",
    "K_B=A^b\\bmod p",
    `${A}^{${b}}\\bmod ${p}`,
    "K = " + kb,
    { bob: { K: kb } },
    ["K_B = pow(at_bob, b, p)"],
  );
  add(
    t("Секреты совпали", "Secrets match"),
    t(
      "Порядок умножения показателей не меняет результат. Общее число не передавалось по сети.",
      "Multiplication of exponents commutes. The shared number never crossed the network.",
    ),
    "K g a b p",
    "K_A=K_B=g^{ab}\\bmod p",
    `${g}^{${a}\\cdot ${b}}\\bmod ${p}`,
    `Kₐ = Kᵦ = ${ka}`,
    { success: t("Секреты совпали", "Secrets match") },
    ["assert K_A == K_B", "print(K_A)"],
  );
  return finish("diffie_hellman");
}
