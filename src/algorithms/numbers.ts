import type { Id, T } from "../catalog";
export type Params = Record<string, string>;
export function defaults(id: Id): Params {
  return id === "rsa"
    ? { p: "61", q: "53", e: "17", message: "65" }
    : { p: "17", g: "3", a: "4", b: "6" };
}
export function power(x: bigint, k: bigint, n: bigint) {
  let result = 1n;
  for (; k > 0n; k >>= 1n) {
    if (k & 1n) result = (result * x) % n;
    x = (x * x) % n;
  }
  return result;
}
export function gcd(a: bigint, b: bigint) {
  while (b) [a, b] = [b, a % b];
  return a;
}
export function inverse(a: bigint, m: bigint) {
  let r = m,
    x = 0n,
    y = 1n;
  while (a) {
    const q = r / a;
    [r, a] = [a, r % a];
    [x, y] = [y, x - q * y];
  }
  if (r !== 1n) throw Error("gcd ≠ 1");
  return ((x % m) + m) % m;
}
function below(n: bigint) {
  const bits = n.toString(2).length;
  const bytes = new Uint8Array(Math.ceil(bits / 8));
  for (;;) {
    crypto.getRandomValues(bytes);
    bytes[0] &= 255 >>> (8 * bytes.length - bits);
    const x = bytes.reduce((v, b) => (v << 8n) + BigInt(b), 0n);
    if (x < n) return x;
  }
}
// Exact trial division for classroom numbers, Miller–Rabin for the large demo.
export function prime(n: bigint) {
  if (n < 2n) return false;
  if (n % 2n === 0n) return n === 2n;
  for (let d = 3n; d <= 101n; d += 2n) {
    if (d * d > n) return true;
    if (n % d === 0n) return false;
  }
  let odd = n - 1n,
    s = 0;
  while (!(odd & 1n)) {
    odd >>= 1n;
    s++;
  }
  for (let i = 0; i < 32; i++) {
    let x = power(below(n - 3n) + 2n, odd, n);
    if (x === 1n || x === n - 1n) continue;
    for (let j = 1; j < s && x !== n - 1n; j++) x = (x * x) % n;
    if (x !== n - 1n) return false;
  }
  return true;
}
function randomPrime(big: boolean) {
  const floor = big ? 3n << 126n : 31n,
    range = big ? 1n << 126n : 220n;
  for (;;) {
    const x = (below(range) + floor) | 1n;
    if (prime(x)) return x;
  }
}
export function generate(id: Id, big: boolean): Params {
  const p = randomPrime(big);
  if (id === "rsa") {
    const e = big ? 65537n : 17n;
    let q;
    do {
      q = randomPrime(big);
    } while (q === p || gcd((p - 1n) * (q - 1n), e) !== 1n);
    return { p: String(p), q: String(q), e: String(e), message: "65" };
  }
  for (;;) {
    const a = below(p - 3n) + 2n,
      b = below(p - 3n) + 2n,
      g = below(p - 3n) + 2n;
    if (power(g, a * b, p) > 1n)
      return { p: String(p), g: String(g), a: String(a), b: String(b) };
  }
}
export function integer(p: Params, name: string, t: T) {
  if (!/^\d{1,78}$/.test(p[name] ?? ""))
    throw Error(
      name +
        t(
          " — введите целое неотрицательное число до 78 цифр.",
          " — enter a non-negative integer of up to 78 digits.",
        ),
    );
  return BigInt(p[name]);
}
export function checkPrime(value: bigint, name: string, big: boolean, t: T) {
  if (big ? value.toString(2).length !== 128 : value > 9999n)
    throw Error(
      name +
        (big
          ? t(" — нужно 128-битное число.", " must be 128 bits.")
          : t(
              " — максимум 9999 в учебном режиме.",
              " — maximum 9999 in learning mode.",
            )),
    );
  if (value < 3n || !prime(value))
    throw Error(
      name + t(" — нужно нечётное простое число.", " must be an odd prime."),
    );
}
