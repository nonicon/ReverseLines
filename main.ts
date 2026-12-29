// ReverseLines writes the lines of a file in reverse order, byte for byte.
//
// The program works on raw bytes and never decodes text. Only the byte
// 0x0A (LF, U+000A) ends a line; every other byte -- a carriage return,
// a byte-order mark, NUL and other control characters, and every byte of
// a multi-byte UTF-8 character -- belongs to its line and is copied back
// exactly where that line goes. Working on bytes makes that preservation
// automatic and avoids every decoding pitfall (a dropped BOM, a CR eaten
// before an LF, a surrogate pair cut in two).
//
// Line rules: a trailing LF ends the last line and adds no empty line
// after it; a last line without an LF is still a line and gains one in
// the output; an empty file produces an empty output. The output is
// therefore the input's size, or one byte longer when the input has no
// final LF.
//
// The grader starts the program with no argument: it reads the only
// "<id>.in" file in MAKEFUN_INPUT_DIR (falling back to /input) and
// writes "<id>.out" in MAKEFUN_OUTPUT_DIR (falling back to /output).
// With a path argument it instead reads that file and writes the result
// to standard output, as the original brief describes.
//
// Performance: one forward scan records where each line starts, the
// answer is assembled in a single preallocated Buffer by copying lines
// in reverse order, and it is written with one synchronous write. There
// is no per-line write, no front-insertion into a list, and no repeated
// copying of the answer, so the whole run is linear in the file's size
// and a file of 1,000,000 lines finishes well within its time limit.

import { mkdirSync, readdirSync, readFileSync, writeFileSync, writeSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;

function reverseLines(input: Buffer): Buffer {
  const length = input.length;
  if (length === 0) {
    return Buffer.alloc(0);
  }

  // Record the offset at which each line starts. A line starts at the
  // beginning of the file and just after every LF that is not the file's
  // last byte; an LF in the last position ends the final line instead of
  // starting a further empty one.
  const starts: number[] = [0];
  for (let i = 0; i < length; i++) {
    if (input[i] === LF && i + 1 < length) {
      starts.push(i + 1);
    }
  }

  const hasFinalLf = input[length - 1] === LF;
  const output = Buffer.allocUnsafe(hasFinalLf ? length : length + 1);

  // Copy the lines into the answer from last to first, each followed by
  // a single LF. A line ends just before the LF that precedes the next
  // line's start; the final line ends at the file's end, excluding its
  // terminating LF when it has one.
  let position = 0;
  for (let line = starts.length - 1; line >= 0; line--) {
    const start = starts[line];
    const end =
      line + 1 < starts.length
        ? starts[line + 1] - 1
        : hasFinalLf
          ? length - 1
          : length;
    input.copy(output, position, start, end);
    position += end - start;
    output[position] = LF;
    position++;
  }

  return output;
}

function main(): void {
  const argument = process.argv[2];
  if (argument !== undefined) {
    const answer = reverseLines(readFileSync(argument));
    if (answer.length > 0) {
      writeSync(1, answer);
    }
    return;
  }

  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const inputName = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort()[0];
  if (inputName === undefined) {
    throw new Error(`no .in file found in ${inputDir}`);
  }
  const id = inputName.slice(0, -".in".length);

  const answer = reverseLines(readFileSync(join(inputDir, inputName)));
  mkdirSync(outputDir, { recursive: true });
  // A single synchronous write: the answer, empty or not, is fully on
  // disk before the program ends.
  writeFileSync(join(outputDir, `${id}.out`), answer);
}

main();
