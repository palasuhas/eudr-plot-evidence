/**
 * PURPOSE
 *
 *   A browser check that is stopped half-way used to leave its test server running and its
 *   browser's temporary folder on the disk, unseen, until the laptop filled up. This check stops a
 *   run in each way a run can be stopped, and fails if anything is left behind.
 *
 * SUMMARY
 *
 *   - Starts a run that uses `launch`, the one function shoot.mjs starts its server and Chrome with.
 *   - Ends it normally first, then by Ctrl+C, by a stop signal, by a crash, by process.exit, and by
 *     killing it outright.
 *   - Each time, the program it started must be gone, and so must the temporary folder.
 *   - Opens no browser and needs no build: a small program stands in for both.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   STAND_IN
 *     Holds a file open in the folder and works from inside it, so Windows refuses to delete the
 *     folder while it lives, as it does with Chrome's. It starts a child too, as Chrome does.
 *   signals
 *     Windows cannot send one process a SIGTERM (node ends it outright instead), so there the run
 *     raises the signal inside itself. Elsewhere the real signal is sent.
 *   killed outright
 *     Windows only. Elsewhere nothing ends the program when its parent is killed that way.
 *   The real server and the real Chrome are cut short by ./shoot-cleanup-browser.mjs, run by hand.
 *
 * → ./shoot.mjs, ./shoot-cleanup-browser.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const windows = process.platform === "win32";

const STAND_IN = `
  require("node:fs").openSync("held", "w");
  const child = require("node:child_process").spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });
  require("node:fs").writeFileSync("pids", process.pid + " " + child.pid);
  setInterval(() => {}, 1000);`;

/** The run: starts the stand-in, says which processes it has, then ends in the way it is told to. */
const RUN = `
  import { existsSync, readFileSync } from "node:fs";
  import { launch } from ${JSON.stringify(new URL("./shoot.mjs", import.meta.url).href)};
  const [folder, how] = process.argv.slice(1);
  const end = launch(process.execPath, ["-e", ${JSON.stringify(STAND_IN)}], { cwd: folder, folder });
  let pids = "";
  while (!/^\\d+ \\d+$/.test(pids)) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    if (existsSync(folder + "/pids")) pids = readFileSync(folder + "/pids", "utf8");
  }
  process.stdout.write(pids + "\\n");
  if (how === "normal") { end(); end(); }
  if (how === "exit") process.exit(3);
  if (how === "crash") throw new Error("the check crashed");
  if (how === "wait") setInterval(() => {}, 1000);
  if (how.startsWith("SIG")) { setInterval(() => {}, 1000); process.emit(how); }`;

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** True once `check` is, within ten seconds: a killed process takes a moment to be gone. */
async function soon(check) {
  for (let i = 0; i < 100; i++) {
    if (check()) return true;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return false;
}

/** Start a run, end it, and check that its two processes and its folder are gone. */
async function leavesNothing(how, { code, kill }) {
  const folder = mkdtempSync(path.join(tmpdir(), "shoot-cleanup-test-"));
  const run = spawn(process.execPath, ["--input-type=module", "-e", RUN, folder, how], { stdio: ["ignore", "pipe", "pipe"] });
  let errors = "";
  run.stderr.on("data", (data) => (errors += data));
  const ended = new Promise((resolve) => run.on("exit", resolve));
  let pids = [];
  try {
    const line = await Promise.race([new Promise((resolve) => run.stdout.once("data", (data) => resolve(String(data)))), ended.then(() => "")]);
    pids = line.trim().split(" ").filter(Boolean).map(Number);
    assert.equal(pids.length, 2, `the run never started its program: ${errors}`);
    if (kill) {
      assert.ok(pids.every(alive) && existsSync(folder), "there was nothing to clean up, so this proves nothing");
      run.kill(kill);
    }
    const exit = await ended;
    if (code !== undefined) assert.equal(exit, code, errors);
    assert.ok(await soon(() => !pids.some(alive)), `a process was left running: ${errors}`);
    assert.ok(await soon(() => !existsSync(folder)), `the temporary folder was left behind: ${errors}`);
    assert.doesNotMatch(errors, /could not/, "the clean-up reported a failure");
  } finally {
    run.kill("SIGKILL");
    for (const pid of pids) if (alive(pid)) process.kill(pid, "SIGKILL");
    rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
}

test("a run that ends normally leaves no process and no folder", () => leavesNothing("normal", { code: 0 }));

for (const [signal, code] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]]) {
  test(`a run stopped by ${signal} leaves no process and no folder`, () =>
    windows ? leavesNothing(signal, { code }) : leavesNothing("wait", { code, kill: signal }));
}

test("a run that crashes leaves no process and no folder", () => leavesNothing("crash", { code: 1 }));

test("a run that calls process.exit leaves no process and no folder", () => leavesNothing("exit", { code: 3 }));

test("a run killed outright leaves no process and no folder", { skip: !windows && "only Windows ends the program with its parent" }, () =>
  leavesNothing("wait", { kill: "SIGKILL" }));
