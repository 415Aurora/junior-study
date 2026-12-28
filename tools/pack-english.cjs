// Rebuild from the extracted package directory of @echogarden/flite-wasi@0.1.1.
// node tools/pack-english.cjs path/to/package
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { gzipSync } = require('node:zlib');
const input = process.argv[2];
const output = path.join(__dirname, '../docs/assets/english-voice');
const data = fs.readFileSync(path.join(input, 'flite.wasm'));
// Boundaries below come from the data and DWARF sections of this exact build.
if (createHash('sha256').update(data).digest('hex') !==
    'f975276f4f2a6de78613f197533aac2167d181b77020866d142d594bcc2a0e80')
  throw Error('Expected @echogarden/flite-wasi 0.1.1');

// Strip custom debug sections. Retain all code, the English dictionary and
// SLT / RMS. Zero unused KAL, AWB_TIME, KAL16 and AWB tables in place so
// offsets in the module stay intact while gzip compresses the gap.
const wasm = data.subarray(0, 17284756);
const base = 197895 - 1024; // first data segment file offset minus memory address
wasm.fill(0, base + 172048, base + 10551152);
if (!WebAssembly.validate(wasm)) throw Error('Invalid Flite module');
const pack = gzipSync(wasm, { level: 9 }).toString('base64');
fs.mkdirSync(output, { recursive: true });
fs.copyFileSync(path.join(input, 'COPYING'), path.join(output, 'COPYING.txt'));
// A classic script also works under file://, where fetch of a local wasm file fails.
const header = '// CMU Flite via @echogarden/flite-wasi 0.1.1, modified for SLT/RMS. See COPYING.txt and tools/pack-english.cjs.\n';
fs.writeFileSync(path.join(output, 'flite.js'), header + "window.englishFlite = '" + pack + "';\n");
