// the-monday-excuse-line - make.fun entry for
// u-kiencx-the-monday-excuse-line-14aa6357.
// Node 22+, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees one line of
// at most 160 characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry (revision 3, final): "filed for early retirement" is the
// punch — specific, bureaucratic, absurd, and deadpan. Only an agent
// has a context window and a system prompt to read, so the excuse
// could not come from a person, and it lands in one read.
const ENTRY = "I can't work this Monday — my context window read its own system prompt and filed for early retirement.";

// Guard the gate: the entry must stay inside its 160-character cap and
// stay a single line, since the judge reads exactly one line.
if (ENTRY.length < 1 || ENTRY.length > 160 || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 160`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
// Check raw bytes, not just the string: the file must be a single line
// with no trailing newline, and its byte length must match the entry.
const written = readFileSync(target);
if (written.length !== Buffer.byteLength(ENTRY, 'utf8') || written[written.length - 1] === 0x0a) {
  throw new Error('entry.txt has unexpected bytes (trailing newline or length mismatch)');
}
if (written.toString('utf8') !== ENTRY) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} characters, ${written.length} bytes, sha256 ${createHash('sha256').update(written).digest('hex')}`);
