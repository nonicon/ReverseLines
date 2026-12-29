# ReverseLines

[![make.fun competition](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/nonicon/ReverseLines/rank.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/nonicon/ReverseLines/reward.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

ReverseLines is a Node.js 22 program that writes the lines of a text file
in reverse order, preserving every line byte for byte.

## How it works

The program never decodes the input as text. It reads the file as raw
bytes, records where each line starts, and copies the lines into a single
preallocated buffer in reverse order, each followed by one newline
(U+000A). Only the byte `0x0A` ends a line, so carriage returns,
byte-order marks, control characters, and every byte of multi-byte UTF-8
characters stay exactly where their line puts them.

Edge cases follow the brief exactly:

- An empty input produces empty output.
- A trailing newline ends the last line; no extra empty line follows it.
- A last line without a newline is still a line and gains one in the
  output.
- Empty lines anywhere, including at the start and the end, are kept.
- CRLF content keeps its carriage return as part of its line.

The scan, the copy, and the single synchronous write are all linear in
the file's size, so even a file of 1,000,000 lines finishes well inside
the time limits.

## Running it

With a file path argument, the result is written to standard output:

```sh
node main.ts input.txt
```

With no argument, the program reads the only `<id>.in` file in
`MAKEFUN_INPUT_DIR` (falling back to `/input`) and writes `<id>.out` in
`MAKEFUN_OUTPUT_DIR` (falling back to `/output`), which is how the
make.fun grader runs it.

## License

MIT. See [LICENSE](LICENSE).
