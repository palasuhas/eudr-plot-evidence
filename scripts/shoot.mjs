/**
 * PURPOSE
 *
 *   A screenshot or a measurement is only worth recording if it came from the app as it is now,
 *   in a browser that cannot touch anything of the user's. This tool starts its own production
 *   server and its own invisible Chrome, and shuts both down when it is done.
 *
 * SUMMARY
 *
 *   - Serves a fresh production build and drives a sealed headless Chrome over it.
 *   - Refuses a port somebody else is already answering on.
 *   - Tears down both by the process id it started, never by a name or a pattern, and deletes the
 *     browser's temporary profile, also when the run is cut short.
 *   - Not a test: a driver script imports it and says which states to shoot.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   withServer, withChrome
 *     The sealed headless instance of process.md, all five conditions: headless, its own profile
 *     deleted afterwards, a debugging port on 127.0.0.1 chosen for the run and refused if busy, no
 *     browser it did not start, and a time limit with teardown by the process id it started.
 *   launch
 *     Starts either one and hands back the only way to end it. A run cut short by Ctrl+C, a stop
 *     signal, a crash or process.exit ends whatever it still has running on its way out.
 *     A run killed outright gets no way out: Windows then ends the program it started, which is
 *     why nothing here goes through a shell (a shell's own child would survive), and a small
 *     helper process deletes the profile. If that helper is killed as well, the profile stays.
 *   CONFIGURE
 *     Where Chrome is, and the command that serves a production build. Run the build first; this
 *     serves, it does not build.
 *   page.press, page.key
 *     The one real mouse click and the one real key press every browser check shares, so the
 *     browser's own focus rules run as they do for a person (review PR40-R6).
 *   WebSocket
 *     Chrome speaks the DevTools Protocol over one, and node has had a client since 22, so there
 *     is no dependency.
 *
 * → ./throwaway-ports.test.mjs, ./shoot-cleanup.test.mjs, ./shoot-cleanup-browser.mjs
 * → ../docs/decisions/process.md#a-sealed-headless-instance-needs-no-asking
 * → ../docs/decisions/process.md#a-browser-window-is-not-yours-to-close
 * → ../docs/decisions/code.md#no-new-dependency-for-what-a-few-lines-do
 */
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

/* CONFIGURE: Windows' install path. CHROME overrides it, which is the whole of this
 * script's portability story. */
const CHROME =
  process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** The keys `page.key` presses: each one's `code` and Windows key code, which CDP needs to act. */
const KEYS = { Tab: ['Tab', 9], Enter: ['Enter', 13], Escape: ['Escape', 27] }

/**
 * Run in a page with `onNewDocument`, before any of the page's own code: collects uncaught errors,
 * rejected promises and script-policy refusals into `window.__errors`, as "error: …",
 * "rejection: …" and "refused: <directive>". One copy, shared by every browser check.
 */
export const WATCH_ERRORS =
  'window.__errors=[];' +
  'addEventListener("error",e=>window.__errors.push("error: "+e.message));' +
  'addEventListener("unhandledrejection",e=>window.__errors.push("rejection: "+e.reason));' +
  'addEventListener("securitypolicyviolation",e=>window.__errors.push("refused: "+e.violatedDirective))'

/**
 * True in the page once code has read what is in the lookup's box: "Look up" is enabled and no line
 * says the text will go to the AI (plan 11). One copy, shared by every browser check that waits for
 * it, so the next change to the lookup is one edit (review R51-5).
 */
export const CODE_READ =
  "!document.querySelector('form[data-intake] [data-look-up]').disabled && !document.querySelector('[data-ai-notice]')"

/**
 * Zoom the map from the whole world to farm size, so a shape drawn on it is under the 10,000
 * hectares one lookup reads; larger, and Look up is off (../src/components/AreaCount.tsx).
 */
export async function zoomToFarm(page) {
  for (let i = 0; i < 12; i++) {
    await page.run("document.querySelector('.maplibregl-ctrl-zoom-in').click()")
    await sleep(450)
  }
}

/**
 * Refuse a port somebody else is already answering on.
 *
 * A run that crashed leaves both its server and its headless Chrome alive, and
 * the next run connects to whichever is still there: a `next start` from before
 * the change being photographed, or a browser on another profile. Either way
 * the pass reports the old thing as the new one, which was the source repo's most
 * expensive recorded mistake and the one it kept repeating in new costumes.
 * The browser half has no window to close, so nothing on screen says it is
 * there.
 *   → ../docs/decisions/process.md#a-browser-number-is-only-as-fresh-as-the-server-under-it
 */
async function refuseOccupied(port, probe, what) {
  try {
    await fetch(`http://127.0.0.1:${port}${probe}`)
  } catch {
    /* Nothing answers, but a program that is still shutting down can hold the port a while longer.
     * Chrome would then listen on another address without a word, and the run would wait for it
     * until its time limit. So wait until the port can really be had. */
    for (let i = 0; i < 150; i++) {
      if (await canListen(port)) return
      await sleep(200)
    }
    throw new Error(`port ${port} is held by a program that does not answer on it. Pass another port.`)
  }
  throw new Error(
    `something is already answering on ${port}. It is probably a previous run's ${what}: find it ` +
      `with \`netstat -ano | grep :${port}\` and kill that process id, or pass another port.`,
  )
}

/** Whether this process can listen on `port` right now. It lets go of it again at once. */
const canListen = (port) =>
  new Promise((resolve) => {
    const probe = createServer().once('error', () => resolve(false))
    probe.listen(port, '127.0.0.1', () => probe.close(() => resolve(true)))
  })

/** What this run started and has not ended yet: one function each, all of them synchronous,
 * because nothing else runs once node is exiting. */
const running = new Set()

/** Whether a process this run started is still there. Its id cannot have passed to another program
 * while node still holds the process, which it does until it has seen it exit. */
function alive(child) {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) return false
  try {
    return process.kill(child.pid, 0)
  } catch {
    return false
  }
}

/** Wait without letting go: a promise is never answered once node is exiting. */
const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

/** End everything still running when node exits, and make the stop signals exit node. */
function cleanUpOnExit() {
  if (cleanUpOnExit.on) return
  cleanUpOnExit.on = true
  process.on('exit', () => { for (const end of running) end() })
  for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129]]) process.on(signal, () => process.exit(code))
}

/** The helper that outlives a run killed outright: it waits for this process to be gone, which
 * closes its input, then deletes the folder, trying twice a second for two minutes whatever the
 * error. It stops once the folder has stayed away for three seconds, because a browser that is
 * still shutting down can write it again. After a normal run the folder is already gone. */
const DELETE_AFTERWARDS = `
  const { existsSync, rmSync } = require('node:fs')
  let tries = 0, gone = 0
  process.stdin.resume().on('close', function again() {
    if (existsSync(process.argv[1])) gone = 0
    else if (++gone > 6) return
    try { rmSync(process.argv[1], { recursive: true, force: true }) } catch {}
    if (++tries < 240) setTimeout(again, 500)
  })`

/**
 * Start a program, with no shell in between, and return the function that ends it and deletes
 * `folder`, the temporary folder it was given, if any. Calling it twice is harmless.
 */
export function launch(command, args, { folder, ...options } = {}) {
  cleanUpOnExit()
  /* Outside Windows the program leads a process group of its own, so its children can be ended with
   * it. On Windows it must not be detached, or it would outlive a run killed outright. */
  const child = spawn(command, args, { ...options, stdio: 'ignore', detached: process.platform !== 'win32' })
  let helper
  if (folder) {
    helper = spawn(process.execPath, ['-e', DELETE_AFTERWARDS, folder], { detached: true, windowsHide: true, stdio: ['pipe', 'ignore', 'ignore'] })
    helper.unref()
    helper.stdin.unref()
  }

  const end = () => {
    if (!running.delete(end)) return
    /* By pid, and by the pid of the process this script started. `/T` takes the children it
     * spawned; it reaches no other server and no other Chrome. Judged by whether the process is
     * gone, not by taskkill's answer: that is an error too when a child had just left by itself. */
    if (alive(child)) {
      let failed
      if (process.platform === 'win32') {
        const kill = spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { encoding: 'utf8', windowsHide: true, timeout: 60_000 })
        if (alive(child)) child.kill('SIGKILL')
        for (let i = 0; i < 50 && alive(child); i++) pause(100)
        if (alive(child)) failed = kill.error?.message ?? kill.stderr.trim()
      } else {
        /* The minus sign means the whole group. Not checked with `alive`: here an ended process
         * still counts as there until node, which is busy in this very function, takes note. */
        try {
          process.kill(-child.pid, 'SIGKILL')
        } catch (error) {
          failed = error.message
        }
      }
      if (failed !== undefined) console.warn(`could not end process ${child.pid} (${command}), it may still be running: ${failed}`)
    }
    if (!folder) return
    try {
      /* Windows holds the folder for a moment after the process is gone, and for many seconds on a
       * busy laptop, so this tries again, waiting a little longer each time, for about 20 seconds. */
      rmSync(folder, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 })
    } catch (error) {
      /* Not worth failing a screenshot pass over, but never silent. */
      console.warn(`could not delete the temporary folder ${folder} yet, a helper keeps trying for two minutes: ${error.message}`)
    }
    helper.stdin.destroy()
  }
  running.add(end)
  return end
}

/**
 * Chrome, driven for the length of one function, then killed by its pid.
 *
 * `run` is handed a page object with the four verbs a screenshot session needs:
 * `go`, `run`, `wait` and `shot`.
 */
export async function withChrome(drive, { port = 9333, width = 1280, height = 900, scrollbars = false, limit = 600_000, tour = false } = {}) {
  await refuseOccupied(port, '/json/version', 'headless Chrome')

  const profile = mkdtempSync(path.join(tmpdir(), 'shoot-'))
  let page
  const end = launch(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      `--window-size=${width},${height}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      /* Hidden for steady pictures, unless a check is about a scroll bar. */
      ...(scrollbars ? [] : ['--hide-scrollbars']),
      '--force-device-scale-factor=1',
      'about:blank',
    ],
    { folder: profile },
  )

  try {
    /* A time limit over attaching and driving, so a run that hangs still reaches the teardown
     * below (process.md's fifth condition). Ten minutes, not the kit's five, because some
     * checks here wait on live map lookups. */
    let timer
    const overrun = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`the browser run passed its ${limit / 1000}-second limit`)), limit)
    })
    try {
      await Promise.race([
        (async () => {
          page = await attach(port, { width, height })
          /* A fresh profile is a first visit, whose intro tour would take the focus and cover the
           * page, so it is marked as seen unless the check is about the tour. */
          if (!tour) await page.onNewDocument("try { localStorage.setItem('eudr:toured', 'done') } catch {}")
          await drive(page)
        })(),
        overrun,
      ])
    } finally {
      clearTimeout(timer)
    }
  } finally {
    /* The socket keeps node's event loop alive on its own, so a driver that
     * forgot to close it would hang after its last screenshot. */
    page?.close()
    end()
    /* `end` holds node still while it works. A check that relays requests to the server may have
     * some under way, and they get this moment to finish before the server is ended too. */
    await sleep(500)
  }
}

/** The browser endpoint, once it is listening. Chrome takes a moment to open it. */
async function endpoint(port) {
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`)
      const { webSocketDebuggerUrl } = await response.json()
      if (webSocketDebuggerUrl) return webSocketDebuggerUrl
    } catch {
      /* not up yet */
    }
    await sleep(100)
  }
  throw new Error(`chrome never opened a debugging port on ${port}`)
}

/** One socket, one page target, flattened sessions. */
async function attach(port, { width, height }) {
  const socket = new WebSocket(await endpoint(port))
  await new Promise((resolve, reject) => {
    socket.onopen = resolve
    socket.onerror = () => reject(new Error('the devtools socket refused the connection'))
  })

  let id = 0
  const pending = new Map()
  const listeners = []
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.method) for (const listen of listeners) listen(message)
    const waiting = pending.get(message.id)
    if (!waiting) return
    pending.delete(message.id)
    if (message.error) waiting.reject(new Error(`${message.error.message}`))
    else waiting.resolve(message.result)
  }

  const call = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const next = ++id
      pending.set(next, { resolve, reject })
      socket.send(JSON.stringify({ id: next, method, params, sessionId }))
    })

  const { targetId } = await call('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true })
  const send = (method, params) => call(method, params, sessionId)

  await send('Page.enable')
  await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  })

  /** Evaluate an expression in the page and return its value. */
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    if (exceptionDetails) {
      const detail = exceptionDetails.exception?.description ?? exceptionDetails.text
      throw new Error(`in the page: ${detail}`)
    }
    return result.value
  }

  return {
    /**
     * Run an expression in every page **before** anything the page itself
     * loads — before the inline script in <head>, before React. This is how a
     * "was it right on the first frame" question gets a real answer rather than
     * a reassuring one: a requestAnimationFrame callback registered here runs
     * before the first paint.
     */
    async onNewDocument(expression) {
      await send('Page.addScriptToEvaluateOnNewDocument', { source: expression })
    },

    /** Anything else the DevTools protocol can do. The escape hatch, so this
     * file does not grow a wrapper per verb. A third argument sends it to another
     * session, such as a worker's from Target.attachedToTarget. */
    cdp: (method, params, session = sessionId) => call(method, params, session),

    /** A real left click at (x, y). Through the Input domain, so the browser's own pointer, focus
     * and `:focus-visible` rules run as they do for a person; a script's click() would not. */
    async press(x, y) {
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
    },

    /** A real key press: Tab, Enter or Escape, Shift held if asked (8 in CDP's modifiers). Enter
     * carries its character, or the browser presses nothing. */
    async key(name, { shift = false } = {}) {
      const [code, vk] = KEYS[name], modifiers = shift ? 8 : 0
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code, windowsVirtualKeyCode: vk, modifiers, ...(name === 'Enter' ? { text: '\r' } : {}) })
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: vk, modifiers })
    },

    /** Every DevTools event, as { method, params, sessionId }, after the domain is enabled. */
    on: (listen) => listeners.push(listen),

    /** Let go of the browser. Called by withChrome; drivers do not. */
    close: () => socket.close(),

    /** Navigate, and wait until the document is done and the fonts are in. */
    async go(url) {
      await send('Page.navigate', { url })
      await this.wait('document.readyState === "complete"')
      await evaluate('document.fonts.ready')
      await sleep(400)
    },

    /** Run an expression in the page. */
    run: evaluate,

    /** Poll an expression until it is true. */
    async wait(expression, { timeout = 10_000 } = {}) {
      const deadline = Date.now() + timeout
      while (Date.now() < deadline) {
        if (await evaluate(`Boolean(${expression})`)) return
        await sleep(100)
      }
      throw new Error(`waited ${timeout}ms and this never became true: ${expression}`)
    },

    /** The viewport, in this theme, at this size. */
    async theme(name) {
      await send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-color-scheme', value: name }],
      })
    },

    /** Resize, for the responsive pass. */
    async resize(nextWidth, nextHeight = height) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: nextWidth,
        height: nextHeight,
        deviceScaleFactor: 1,
        mobile: false,
      })
      await sleep(200)
    },

    /** A PNG on disk. The directory is created; the file is overwritten. */
    async shot(file) {
      const { data } = await send('Page.captureScreenshot', { format: 'png' })
      mkdirSync(path.dirname(file), { recursive: true })
      writeFileSync(file, Buffer.from(data, 'base64'))
      return file
    },
  }
}

/**
 * A production build on a throwaway port, killed by its pid when `drive`
 * returns. A development server serves a stylesheet that may be a day and a
 * half old, and the page it renders is plausible enough to reason about.
 *   → ../docs/decisions/process.md#a-browser-number-is-only-as-fresh-as-the-server-under-it
 */
export async function withServer(drive, { port = 3100 } = {}) {
  const root = path.resolve(import.meta.dirname, '..')
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`the port must be a whole number from 1 to 65535, not ${port}`)

  await refuseOccupied(port, '/', 'server')
  return await start()

  async function start() {
    /* CONFIGURE: the command that serves this project's production build on `port`.
     * `-H 127.0.0.1` keeps it on this machine: Next's default listens on every
     * network interface, and this build runs with `.env.local` loaded. Next's own file, run by
     * this same node, because `npx` needs a shell on Windows. */
    const next = path.join(root, 'node_modules/next/dist/bin/next')
    const end = launch(process.execPath, [next, 'start', '-H', '127.0.0.1', '--port', String(port)], { cwd: root })

    try {
      for (let attempt = 0; ; attempt++) {
        try {
          /* Read to the end, so no half-read answer is cut off when the server is ended. */
          await (await fetch(`http://127.0.0.1:${port}/`)).arrayBuffer()
          break
        } catch {
          // Two servers starting at once on a busy laptop have taken over half a minute.
          if (attempt > 450) throw new Error(`the server never answered on ${port}`)
          await sleep(200)
        }
      }
      await drive(`http://127.0.0.1:${port}`)
    } finally {
      end()
    }
  }
}
