// Entry program for the make.fun news-image-20261205 bounty (resubmit v2).
// The newspaper image is drawn at build time and shipped in this repository
// as entry.png; this program only places a byte-identical copy at
// /output/entry.png. It reads nothing from the network and writes nothing
// else, so two runs always produce the same bytes.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

// Fail fast with a clear message if the shipped image is missing, instead of
// a bare ENOENT from the copy call.
if (!existsSync(source)) {
  throw new Error(`shipped image not found: ${source}`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// Self-check: the shipped file must be a whole PNG, and the copy must be
// byte-identical to it.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const a = readFileSync(source);
if (!a.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error("entry.png is not a PNG file");
}
const b = readFileSync(target);
if (!a.equals(b)) {
  throw new Error("entry.png copy differs from the shipped image");
}
console.log(`wrote ${target} (${b.length} bytes)`);
