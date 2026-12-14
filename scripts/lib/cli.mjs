/**
 * Small strict argument parser shared by the chisel scripts.
 * Unknown options and missing values are errors, not silent no-ops.
 *
 *   parseArgs(argv, { flags: ["quiet"], values: ["json", "min"] })
 *
 * Accepts `--key value`, `--key=value`, and `--` to end option parsing.
 */

export class UsageError extends Error {}

export function parseArgs(argv, { flags = [], values = [], aliases = {} } = {}) {
  const flagSet = new Set(flags);
  const valueSet = new Set(values);
  const args = { _: [] };
  let rest = false;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (rest) {
      args._.push(a);
      continue;
    }
    if (a === "--") {
      rest = true;
      continue;
    }
    if (!a.startsWith("-")) {
      args._.push(a);
      continue;
    }

    let key;
    let inline;
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      inline = eq === -1 ? undefined : a.slice(eq + 1);
    } else {
      const short = a.slice(1);
      if (!Object.hasOwn(aliases, short)) throw new UsageError(`Unknown option: ${a}. See --help.`);
      key = aliases[short];
    }

    if (flagSet.has(key)) {
      if (inline !== undefined) throw new UsageError(`--${key} does not take a value`);
      args[key] = true;
    } else if (valueSet.has(key)) {
      let v = inline;
      if (v === undefined) {
        v = argv[i + 1];
        if (v === undefined || v.startsWith("--")) throw new UsageError(`--${key} needs a value`);
        i++;
      }
      args[key] = v;
    } else {
      throw new UsageError(`Unknown option: --${key}. See --help.`);
    }
  }
  return args;
}

/** Parse a finite number from a CLI value or throw a readable error. */
export function toNumber(name, raw) {
  const n = Number(raw);
  if (raw === true || raw === "" || !Number.isFinite(n)) {
    throw new UsageError(`--${name} must be a number, got "${raw}"`);
  }
  return n;
}
