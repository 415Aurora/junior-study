'use strict';
// Offline English voices. A classic script keeps the local file:// edition usable.
window.EnglishVoice = (() => {
  let engine, context;

  function load() {
    if (!engine) {
      engine = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'assets/english-voice/flite.js';
        script.onerror = () => reject(Error('Voice pack unavailable'));
        script.onload = () => resolve(window.englishFlite);
        document.head.append(script);
      }).then(data => {
        delete window.englishFlite;
        const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(data)
          : Uint8Array.from(atob(data), ch => ch.charCodeAt(0));
        const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
        return new Response(stream).arrayBuffer();
      }).then(bytes => WebAssembly.compile(bytes)).catch(error => {
        engine = null;
        throw error;
      });
    }
    return engine;
  }

  // Flite's WASI command reads only the fixed dialogue in argv and writes a
  // mono WAV to a single in-memory file. No access to the device filesystem.
  async function wave(module, text, reply, slow) {
    const encoder = new TextEncoder();
    const args = ['flite', '-voice', reply ? 'rms' : 'slt', '--setf',
      'duration_stretch=' + (slow ? '1.35' : '1.04'), '-t', text.replace(/[‘’]/g, "'"), '-o', 'out.wav']
      .map(arg => encoder.encode(arg + '\0'));
    const parts = [];
    const badFile = () => 8; // WASI EBADF
    // Reacquire the buffer on every WASI call, as the heap can grow.
    const put = (ptr, n) => new DataView(exports.memory.buffer).setUint32(ptr, n, true);
    const wasi = {
      args_sizes_get(count, size) {
        put(count, args.length);
        put(size, args.reduce((n, a) => n + a.length, 0));
        return 0;
      },
      args_get(ptr, target) {
        const memory = new Uint8Array(exports.memory.buffer);
        for (const arg of args) {
          put(ptr, target);
          memory.set(arg, target);
          target += arg.length;
          ptr += 4;
        }
        return 0;
      },
      fd_prestat_get(fd, ptr) {
        if (fd !== 3) return badFile();
        put(ptr, 0);
        put(ptr + 4, 1);
        return 0;
      },
      fd_prestat_dir_name(fd, ptr) {
        new Uint8Array(exports.memory.buffer)[ptr] = 46; // '.'
        return 0;
      },
      path_open(dir, flags, path, size, oflags, rights, inherit, mode, out) {
        if (dir !== 3) return badFile();
        put(out, 4);
        return 0;
      },
      fd_write(fd, ptr, count, written) {
        const memory = new Uint8Array(exports.memory.buffer);
        const view = new DataView(memory.buffer);
        let size = 0;
        for (let i = 0; i < count; i++, ptr += 8) {
          const start = view.getUint32(ptr, true), length = view.getUint32(ptr + 4, true);
          if (fd === 4) parts.push(memory.slice(start, start + length));
          size += length;
        }
        put(written, size);
        return 0;
      },
      fd_fdstat_get(fd, ptr) {
        if (fd !== 3 && fd !== 4) return badFile();
        put(ptr, fd === 3 ? 3 : 4); // directory or regular file
        put(ptr + 8, 0x2040); // path_open and fd_write
        put(ptr + 12, 0);
        put(ptr + 16, 0x40);
        put(ptr + 20, 0);
        return 0;
      },
      fd_close: () => 0, fd_fdstat_set_flags: badFile,
      fd_read: badFile, fd_seek: badFile, clock_time_get: badFile,
      proc_exit(code) { throw Error('Flite exit ' + code); },
    };
    const { exports } = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi });
    exports._start();
    return new Blob(parts, { type: 'audio/wav' }).arrayBuffer();
  }

  async function play(text, reply, slow, signal) {
    context ||= new AudioContext();
    const [module] = await Promise.all([load(), context.resume()]);
    if (signal.aborted) return;
    const data = await wave(module, text, reply, slow);
    const buffer = await context.decodeAudioData(data);
    if (signal.aborted) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    return new Promise(resolve => {
      signal.addEventListener('abort', () => source.stop(), { once: true });
      source.onended = () => {
        source.disconnect();
        resolve();
      };
      source.start();
    });
  }
  return { play };
})();
