// Rehearses the deploy on a future day: shifts the clock, runs the full build, the daily refresh, seo-qa and the
// tests in a scratch clone, and prints what would block that day's deploy. Found five such breaks on 2026-12-15
// (Christmas price drop, Windham tubing, ended-deal text). Commit first: the clone holds committed files only.
// Usage: node tools/rollover-rehearsal.mjs 3 [11 ...]   (days ahead; about a minute each; ops-state.test.mjs is skipped, as in the deploy)
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const days = process.argv.slice(2).map(Number);
if (!days.length || days.some((n) => !Number.isInteger(n) || n < 1 || n > 120)) {
  console.error("Usage: node tools/rollover-rehearsal.mjs <days ahead> [...]");
  process.exit(2);
}
const scratch = mkdtempSync(join(tmpdir(), "rollover-"));
let failed = false;
try {
  const clock = join(scratch, "clock.cjs");
  writeFileSync(clock, `const R=Date,off=Number(process.env.REHEARSAL_DAYS)*864e5;globalThis.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+off)}static now(){return R.now()+off}};\n`);
  for (const n of days) {
    const dir = join(scratch, `d${n}`);
    execFileSync("git", ["clone", "-q", "--depth", "1", `file://${root}`, dir]);
    const env = { ...process.env, NODE_OPTIONS: `--require ${clock}`, REHEARSAL_DAYS: String(n) };
    delete env.FT_BUILD_DATE;
    const run = (...args) => spawnSync(process.execPath, args, { cwd: dir, env, encoding: "utf8", maxBuffer: 1 << 28 });
    const problems = [];
    for (const script of ["tools/generate-pages.mjs", "tools/this-week.mjs"]) {
      const r = run(script);
      if (r.status !== 0) problems.push(`${script}: ${String(r.stderr ?? r.error ?? "").trim().split("\n").slice(0, 3).join(" ")}`);
    }
    const qa = run("tools/seo-qa.mjs");
    if (qa.status !== 0) problems.push(...`${qa.stdout}${qa.stderr}`.split("\n").filter((line) => line.includes("ERROR")));
    const tests = readdirSync(join(dir, "tools")).filter((f) => f.endsWith(".test.mjs") && f !== "ops-state.test.mjs").map((f) => `tools/${f}`);
    const t = run("--test", "--test-concurrency=2", "--test-reporter=dot", ...tests);
    if (t.status !== 0) problems.push(...t.stdout.split("\n").filter((line) => line.startsWith("✖")), "tests failed");
    failed ||= problems.length > 0;
    console.log(`+${n} days (${new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(Date.now() + n * 864e5))}): ${problems.length ? `BLOCKED\n  ${problems.map((p) => p.trim()).join("\n  ")}` : "clean"}`);
    rmSync(dir, { recursive: true, force: true });
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
