import { test, expect } from "vitest";
import { more, samples, randomExample } from "./more";
const t = (v: string) => v;
for (const id of Object.keys(samples))
  test(id, () => {
    for (const p of [samples[id], randomExample(id)]) {
      const { steps, python } = more[id](p, false, t);
      const end = steps.at(-1)!;
      expect(end.success).toBeTruthy();
      if (id === "ecc") expect(end.alice.local.S).toBe(end.bob.local.S);
      if (["aes", "caesar", "vigenere"].includes(id))
        expect(end.bob.local["M′"]).toBe(
          id === "aes" ? p.message : p.message.toUpperCase(),
        );
      for (const step of steps)
        for (const n of step.lines)
          expect(python.split("\n")[n - 1]).toMatch(/^    /);
    }
  });
test("standard examples", () => {
  expect(more.sha(samples.sha, false, t).steps.at(-1)!.alice.public.H).toBe(
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
  expect(
    more.vigenere(samples.vigenere, false, t).steps.at(-1)!.alice.public.C,
  ).toBe("LXFOPVEFRNHR");
});
