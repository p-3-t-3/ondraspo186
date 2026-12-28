'use strict';

// Spuštění:  node tests/melodik-audio.test.js
//
// Melodik (SN76489) podle oprav v picoM8:
//  - ultrazvukový tón drží vysokou úroveň (přehrávání vzorků přes hlasitost),
//  - tón je box-filtrovaný (bez falešných tónů z aliasingu),
//  - zápis uprostřed snímku zní od svého T-stavu, ne až od konce snímku.

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const sandbox = { console, Float32Array, Uint8Array, Math };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'SN76489.js'), 'utf8'), sandbox, { filename: 'SN76489.js' });
const { SN76489 } = sandbox;

// Funkce audio snímku z ondra.js (od _initAudioFrame po updateInternalSound).
const ondraSource = fs.readFileSync(path.join(root, 'ondra.js'), 'utf8');
const begin = ondraSource.indexOf('function _initAudioFrame()');
const end = ondraSource.indexOf('function updateInternalSound(');
assert(begin >= 0 && end > begin, 'Audio frame functions not found in ondra.js');

let failures = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`ok   ${name}`);
  } catch (error) {
    failures++;
    console.log(`FAIL ${name}\n     ${error.message}`);
  }
}

check('SN76489: ultrasonic tone is held high (volume sample playback)', () => {
  const psg = new SN76489();
  psg.write(0x81); psg.write(0x00);          // tone A period 1: 125 kHz
  psg.write(0x90);
  const buffer = new Float32Array(256);
  psg.renderChannels(buffer, 48000, 0.25);
  assert.ok(buffer.every(v => Math.abs(v - 0.25) < 1e-6), `got ${buffer[0]}`);
});

check('SN76489: tone is box-filtered', () => {
  const psg = new SN76489();
  psg.write(0x88); psg.write(0x00); psg.write(0x90);   // period 8: 15.6 kHz
  const buffer = new Float32Array(4800);
  psg.renderChannels(buffer, 48000, 0.25);
  const mean = buffer.reduce((a, v) => a + v, 0) / buffer.length;
  assert.ok(Math.abs(mean) < 0.01, `mean ${mean}`);
  assert.ok(buffer.some(v => Math.abs(v) < 0.24), 'expected intermediate levels');
});

function frameHarness() {
  const messages = [];
  const ctx = {
    console, Float32Array, Uint8Array, Math,
    FRAMES_PER_SEC: 50,
    audioCtx: { sampleRate: 48000 },
    psg: new SN76489(),
    MELODIK_CHANNEL_GAIN: 0.25,
    _audioFrameBuf: null, _audioFramePos: 0, _psgFrameBuf: null,
    _audioTone: 0, _audioCas: 0, _audioTape: 0,
    window: { _soundNode: { port: { postMessage: msg => messages.push(msg) } } }
  };
  vm.createContext(ctx);
  vm.runInContext(ondraSource.slice(begin, end), ctx);
  vm.runInContext('_initAudioFrame();', ctx);
  return { ctx, messages };
}

check('Melodik: a write mid-frame sounds from its T-state', () => {
  const { ctx, messages } = frameHarness();
  const total = 40000;
  // Tone A, period 1 (held high), switched on at a quarter of the frame and
  // stepped down at three quarters: volume-register PCM.
  ctx.psg.write(0x81); ctx.psg.write(0x00);
  vm.runInContext(`_fillAudioFrame(${total / 4}, ${total}); psg.write(0x90);`, ctx);
  vm.runInContext(`_fillAudioFrame(${3 * total / 4}, ${total}); psg.write(0x98);`, ctx);
  vm.runInContext(`_flushAudioFrame(${total});`, ctx);
  const buf = messages[0].psg;
  assert.strictEqual(buf.length, 960);
  const at = f => buf[Math.floor(f * buf.length)];
  assert.ok(Math.abs(at(0.1)) < 1e-6, `before the write: ${at(0.1)}`);
  assert.ok(Math.abs(at(0.5) - 0.25) < 1e-6, `after the first write: ${at(0.5)}`);
  const low = 0.25 * SN76489.VOLUME_TABLE[8];
  assert.ok(Math.abs(at(0.9) - low) < 1e-6, `after the second write: ${at(0.9)}`);
});

check('Melodik: the STB write catches the sound up before psg.write', () => {
  const stb = ondraSource.indexOf('melodikStb === 1 && newStb === 0');
  const fill = ondraSource.indexOf('_fillAudioFrame(frameTstates, cyclesPerFrame());', stb);
  const write = ondraSource.indexOf('psg.write(port09);', stb);
  assert.ok(stb > 0 && fill > stb && fill < write, 'expected _fillAudioFrame before psg.write');
});

if (failures) {
  console.log(`\n${failures} test(s) failed`);
  process.exit(1);
}
console.log('\nMelodik audio: all OK');
