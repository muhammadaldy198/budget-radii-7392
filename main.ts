import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) throw new Error("no .in file in input directory");
const data = readFileSync(join(inputDir, inputName));

function manacher(buf: Buffer, start: number, n: number): number {
  const d1 = new Int32Array(n);
  let best = 1;
  let left = 0;
  let right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(d1[left + right - i], right - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    if (2 * k - 1 > best) best = 2 * k - 1;
    if (i + k - 1 > right) {
      left = i - k + 1;
      right = i + k - 1;
    }
  }
  if (best === n) return best;
  const d2 = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(d2[left + right - i + 1], right - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    if (2 * k > best) best = 2 * k;
    if (i + k - 1 > right) {
      left = i - k;
      right = i + k - 1;
    }
  }
  return best;
}

function solveLine(buf: Buffer, start: number, n: number): number {
  if (n <= 1) return n;
  let budget = n <= 32 ? n * n + 64 : 4 * n + 64;
  let best = 1;
  for (let c = 0; c < n; c++) {
    let lo = c - 1;
    let hi = c + 1;
    while (lo >= 0 && hi < n) {
      if (--budget < 0) return manacher(buf, start, n);
      if (buf[start + lo] !== buf[start + hi]) break;
      lo--;
      hi++;
    }
    const odd = hi - lo - 1;
    if (odd > best) {
      best = odd;
      if (best === n) return best;
    }
    lo = c - 1;
    hi = c;
    while (lo >= 0 && hi < n) {
      if (--budget < 0) return manacher(buf, start, n);
      if (buf[start + lo] !== buf[start + hi]) break;
      lo--;
      hi++;
    }
    const even = hi - lo - 1;
    if (even > best) {
      best = even;
      if (best === n) return best;
    }
  }
  return best;
}

const answers: string[] = [];
let lineStart = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    answers.push(String(solveLine(data, lineStart, i - lineStart)));
    lineStart = i + 1;
  }
}
if (lineStart < data.length) {
  answers.push(String(solveLine(data, lineStart, data.length - lineStart)));
}
const outputName = inputName.slice(0, -3) + ".out";
writeFileSync(join(outputDir, outputName), answers.join("\n") + "\n");
