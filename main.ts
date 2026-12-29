// Reverse the lines of a file — first-to-pass entry.
//
// Only LF (0x0A) ends a line. Every other byte — CR, VT, FF, the UTF-8
// bytes of U+0085 / U+2028 / U+2029 / U+FEFF, NUL, blanks at either end
// of a line — belongs to its line and is written back exactly where it
// was. Working on the raw bytes makes that automatic: the file is valid
// UTF-8 and 0x0A can never occur inside a multi-byte UTF-8 sequence, so
// no decoding is needed and nothing (a leading byte-order mark above
// all) can be dropped or repaired on the way through.
//
// Line rules, byte for byte:
//   - an empty file has no lines and gives an empty answer file;
//   - a trailing LF ends the last line; no empty line follows it;
//   - a last line with no LF after it is a line all the same and gets
//     an LF in the answer like every other line.
// So the answer is exactly as long as the input, or one byte longer
// when a non-empty input has no final LF.
//
// One pass collects where each line starts (offsets in a typed array,
// grown by doubling — up to 1,000,000 lines, no per-line objects, no
// recursion, nothing quadratic), then the lines are copied back to
// front into one preallocated buffer and written once, synchronously,
// so the answer is on disk before the program ends.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The input directory holds exactly one file, <id>.in.
const name = readdirSync(inputDir).find((f) => f.endsWith(".in"));
if (!name) throw new Error("no .in file in input directory");
const id = name.slice(0, -3);

const data = readFileSync(join(inputDir, name));
const n = data.length;

if (n === 0) {
  // No lines: the answer is an empty file, which must still be written.
  writeFileSync(join(outputDir, id + ".out"), data);
} else {
  const endsWithLf = data[n - 1] === 0x0a;

  // starts[i] = byte offset where line i begins. Line i ends just
  // before the LF that precedes starts[i + 1] (or at n for a final
  // line with no LF). Count first with indexOf so the array is sized
  // exactly once for the common shapes, then fill it in a second scan;
  // both scans are memchr-speed and allocation-free.
  let lineCount = 0;
  for (let p = data.indexOf(0x0a); p !== -1; p = data.indexOf(0x0a, p + 1)) {
    lineCount++;
  }
  if (!endsWithLf) lineCount++;

  const starts = new Int32Array(lineCount);
  starts[0] = 0;
  let idx = 1;
  for (let p = data.indexOf(0x0a); p !== -1 && idx < lineCount; p = data.indexOf(0x0a, p + 1)) {
    starts[idx++] = p + 1;
  }

  // allocUnsafe is safe here: the loop below writes every byte of the
  // answer — each line's bytes plus its LF tile the whole buffer, with
  // no gap an uninitialised byte could show through.
  const out = Buffer.allocUnsafe(endsWithLf ? n : n + 1);
  let w = 0;
  for (let i = lineCount - 1; i >= 0; i--) {
    const start = starts[i];
    // End of this line's bytes, LF excluded: the next line starts one
    // byte after this line's LF; the last line ends at its LF or at n.
    const end =
      i + 1 < lineCount ? starts[i + 1] - 1 : endsWithLf ? n - 1 : n;
    data.copy(out, w, start, end);
    w += end - start;
    out[w++] = 0x0a;
  }

  writeFileSync(join(outputDir, id + ".out"), out);
}
