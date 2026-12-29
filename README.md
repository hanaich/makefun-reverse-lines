# makefun-reverse-lines

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/hanaich/makefun-reverse-lines/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/hanaich/makefun-reverse-lines/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for the make.fun first-to-pass bounty
[u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c):
write the input file's lines in reverse order, byte for byte.

## How it works

`main.ts` (Node.js 22, no dependencies) reads the single `<id>.in` file
from `/input` (or `$MAKEFUN_INPUT_DIR`) and writes `<id>.out` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`).

Only LF (`0x0A`) ends a line. Every other byte — CR before an LF or
alone, VT, FF, the UTF-8 bytes of U+0085, U+2028, U+2029 and U+FEFF
(a leading byte-order mark included), NUL, blanks at either end of a
line — belongs to its line and is written back exactly where it was.
The program works on the raw bytes and never decodes text: the input
is valid UTF-8 and `0x0A` can never occur inside a multi-byte UTF-8
sequence, so byte scanning is exact and nothing can be dropped,
trimmed or repaired on the way through.

Line rules:

- an empty file has no lines and gives an empty answer file (still
  written);
- a trailing LF ends the last line — no empty line follows it;
- a last line with no LF after it is a line all the same and gets an
  LF in the answer like every other line.

So the answer is exactly as long as the input, or one byte longer when
a non-empty input has no final LF.

## Why it is fast enough

One `indexOf` scan counts the lines, a second fills an `Int32Array` of
line-start offsets (no per-line objects, no recursion, nothing
quadratic at 1,000,000 lines), then the lines are copied back to front
into one preallocated buffer and written once with `writeFileSync`, so
the answer is on disk before the program ends. Locally the largest
public example (10,000,000 bytes, 1,000,000 lines) runs in about
0.4 s including Node.js start, and the 999,996-empty-lines example in
about 0.3 s — well inside their 10 s and 7 s limits.

## Run

```sh
node main.ts   # reads /input/<id>.in, writes /output/<id>.out
```

Locally, point it elsewhere:

```sh
MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts
```

Verified locally against all 16 public examples, byte-identical on
repeated runs, plus a randomized byte-level fuzz against an
independent reference.

## Licence

MIT — see [LICENSE](LICENSE).
