import { describe, it, expect } from "vitest";
import { rsa } from "./rsa";
import { dh } from "./dh";
import { defaults, generate, power, prime, inverse, gcd } from "./numbers";
import { initial, transition } from "../engine/player";
const t = (ru: string) => ru;
const R = defaults("rsa"),
  D = defaults("dh");
const r = rsa(R, false, t),
  d = dh(D, false, t);

describe("Arithmetic", () => {
  it("matches textbook RSA", () => {
    expect(r.steps).toHaveLength(13);
    expect(r.steps[4].bob).toEqual({
      public: { n: "3233", e: "17" },
      local: { p: "61", q: "53", φ: "3120", d: "2753" },
    });
    expect(r.steps[8].alice.public.C).toBe("2790");
    expect(r.steps[11].bob.local["M′"]).toBe("65");
    expect(r.steps[6].observer).toEqual({ e: "17", n: "3233" });
    expect(r.steps[12].observer).toEqual({ e: "17", n: "3233", C: "2790" });
    expect(r.steps[9].packet?.content).toBe("C = 2790");
  });
  it("recovers all residues including zero and non-units", () => {
    for (let x = 0n; x < 3233n; x++)
      expect(power(power(x, 17n, 3233n), 2753n, 3233n)).toBe(x);
  });
  it("round trips UTF-8 bytes", () => {
    const steps = rsa({ ...R, message: "Секрет 🔒" }, false, t).steps;
    expect(steps[12].bob.local["UTF-8"]).toBe("Секрет 🔒");
    expect(steps[12].bob.local["M′"]).toBe(steps[7].alice.local.M);
  });
  it("derives the same DH secret locally", () => {
    expect(d.steps).toHaveLength(10);
    expect(d.steps[9].observer).toEqual({ p: "17", g: "3", A: "13", B: "15" });
    expect(d.steps[7].bob.local.K).toBeUndefined();
    expect(d.steps[9].alice.local.K).toBe("16");
    expect(d.steps[9].bob.local.K).toBe("16");
    for (const step of d.steps)
      expect(step.packet?.content ?? "").not.toContain("K");
  });
  it("checks primality and inverses", () => {
    for (const n of [0n, 1n, 4n, 9n, 561n, 1105n, 3215031751n])
      expect(prime(n)).toBe(false);
    for (const n of [2n, 3n, 61n, 65537n]) expect(prime(n)).toBe(true);
    expect(gcd(17n, 3120n)).toBe(1n);
    expect(inverse(17n, 3120n)).toBe(2753n);
    expect(() => inverse(6n, 9n)).toThrow();
  });
  for (const big of [false, true])
    it("generates valid parameters, large = " + big, () => {
      const params = generate("rsa", big),
        exchange = generate("dh", big);
      expect(rsa(params, big, t).steps.at(-1)?.bob.local["M′"]).toBe("65");
      if (big)
        expect((BigInt(params.p) * BigInt(params.q)).toString(2)).toHaveLength(
          256,
        );
      const last = dh(exchange, big, t).steps.at(-1)!;
      expect(last.alice.local.K).toBe(last.bob.local.K);
    });
  it("rejects invalid input", () => {
    for (const invalid of [
      { q: "61" },
      { p: "4" },
      { q: "-3" },
      { p: "1.2" },
      { e: "0" },
      { e: "12" },
      { message: "" },
      { message: "3233" },
    ] as Record<string, string>[])
      expect(() => rsa({ ...R, ...invalid }, false, t)).toThrow();
    for (const invalid of [
      { p: "21" },
      { a: "0" },
      { b: "17" },
      { g: "1" },
      { a: "" },
    ] as Record<string, string>[])
      expect(() => dh({ ...D, ...invalid }, false, t)).toThrow();
    expect(() => rsa(R, true, t)).toThrow();
  });
});
describe("Playback", () => {
  it("restores previous snapshots without future values", () => {
    const before = transition(initial, 5, 12),
      after = transition(before, "next", 12);
    expect(r.steps[after.index].alice.public.e).toBe("17");
    const restored = transition(after, "prev", 12);
    expect(restored).toEqual(before);
    expect(r.steps[restored.index].observer).toEqual({});
    expect(r.steps[restored.index].alice.public).toEqual({});
  });
  it("starts, pauses, stops, rewinds and resets", () => {
    const one = transition(initial, "play", 2),
      two = transition(one, "tick", 2);
    expect(two).toEqual({ index: 1, playing: true });
    const paused = transition(two, "play", 2);
    expect(transition(paused, "tick", 2)).toEqual(paused);
    const last = transition(two, "tick", 2);
    expect(last).toEqual({ index: 2, playing: false });
    expect(transition(last, "play", 2)).toEqual(one);
    expect(transition(two, "reset", 2)).toEqual(initial);
    expect(transition(initial, "prev", 2)).toEqual(initial);
  });
  it("maps every step to valid Python statements, variables and math", () => {
    for (const lesson of [r, d])
      lesson.steps.forEach((s, i) => {
        expect(s.id.endsWith("-" + (i + 1))).toBe(true);
        expect(s.formula && s.substitution && s.result).toBeTruthy();
        expect(Object.values(s.variables).every(Boolean)).toBe(true);
        for (const n of s.lines)
          expect(lesson.python.split("\n")[n - 1]).toMatch(/^    +\S/);
      });
    expect(r.python.split("\n")[r.steps[1].lines[0] - 1]).toBe("    n = p * q");
  });
});
