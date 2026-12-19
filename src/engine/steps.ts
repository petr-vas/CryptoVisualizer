export type Values = Record<string, string>;
export type Participant = { public: Values; local: Values };
export type Packet = {
  direction: "left" | "right" | "both" | "copy";
  content: string;
  kind: "key" | "cipher" | "data";
};
type Effect = {
  transform?: { from: string; to: string };
  success?: string;
  keys?: boolean;
};
export type Step = Effect & {
  id: string;
  title: string;
  description: string;
  formula: string;
  substitution: string;
  result: string;
  variables: Values;
  alice: Participant;
  bob: Participant;
  observer: Values;
  packet?: Packet;
  lines: number[];
  duration: number;
};
export type Lesson = { steps: Step[]; python: string };
type Data = Record<string, string | bigint>;
type Change = Effect & {
  alice?: Data;
  bob?: Data;
  observe?: Data;
  packet?: Packet;
};
export function builder(
  prefix: string,
  definitions: Values,
  privateNames: string[],
  intro: string[],
) {
  const steps: Step[] = [],
    python = [...intro];
  const person = (): Participant => ({ public: {}, local: {} });
  const alice = person(),
    bob = person(),
    observer: Values = {};
  function update(who: Participant, data: Data = {}) {
    for (const [key, value] of Object.entries(data))
      (privateNames.includes(key) ? who.local : who.public)[key] =
        String(value);
  }
  function add(
    title: string,
    description: string,
    keys: string,
    formula: string,
    substitution: string,
    result: string,
    change: Change,
    code: string[],
  ) {
    update(alice, change.alice);
    update(bob, change.bob);
    for (const [key, value] of Object.entries(change.observe ?? {})) {
      if (privateNames.includes(key))
        throw Error("Local value in public channel");
      observer[key] = String(value);
    }
    const variables = Object.fromEntries(
      keys.split(" ").map((key) => [key, definitions[key]]),
    );
    const lines = code.map((line) => python.push("    " + line));
    steps.push(
      structuredClone({
        id: prefix + "-" + (steps.length + 1),
        title,
        description,
        formula,
        substitution,
        result,
        variables,
        alice,
        bob,
        observer,
        packet: change.packet,
        transform: change.transform,
        success: change.success,
        keys: change.keys,
        lines,
        duration: change.packet?.direction === "both" ? 10300 : 8500,
      }),
    );
  }
  // Keep section breaks and helper definitions in the same line counter as the highlighted statements.
  function section(...lines: string[]) {
    python.push("", ...lines);
  }
  function finish(entry: string): Lesson {
    section("", 'if __name__ == "__main__":', "    " + entry + "()");
    return { steps, python: python.join("\n") };
  }
  return { add, section, finish };
}
